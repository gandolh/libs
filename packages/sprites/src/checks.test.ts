import { describe, expect, it } from "vitest";
import { checkCharacter, checkFrame, checkPalette } from "./checks.js";
import type { Palette } from "./types.js";

const INK = { name: "ink", day: "#2c2738", night: "#100f19" };
const PALETTE: Palette = {
  K: INK,
  x: { name: "shadow", day: "#2c273838", night: "#08071266" },
};

const frame = (grid: string[], alone?: [number, number][]) => ({ name: "crate", grid, anchor: [0, 0] as const, alone });

describe("the palette", () => {
  it("takes 32 colours and refuses 33", () => {
    const of = (count: number): Palette =>
      Object.fromEntries(Array.from({ length: count }, (_, i) => [String.fromCharCode(65 + i), INK]));
    expect(checkPalette(of(32))).toEqual([]);
    expect(checkPalette(of(33))).toEqual(["33 colours, 32 at most"]);
  });

  it.each([
    ["the board's red", "#b42d26"],
    ["the board's amber", "#dfb426"],
    ["the board's green", "#1c9650"],
  ])("refuses %s in a wall, floor or piece of clothing, by day and by night", (_, strong) => {
    expect(checkPalette({ A: { name: "vest", day: strong, night: "#100f19" } })).toEqual([
      `A (vest) by day: ${strong} is as strong as a status colour`,
    ]);
    expect(checkPalette({ A: { name: "vest", day: "#2c2738", night: strong } })).toEqual([
      `A (vest) by night: ${strong} is as strong as a status colour`,
    ]);
  });

  it("lets a light be strong, and a strong blue be worn", () => {
    expect(checkPalette({ Y: { name: "lamp", day: "#efe2c8", night: "#ffb020", lit: true } })).toEqual([]);
    expect(checkPalette({ j: { name: "overalls", day: "#2457c5", night: "#100f19" } })).toEqual([]);
  });

  it("refuses a colour that isn't written as hex", () => {
    expect(checkPalette({ A: { name: "wall", day: "white", night: "#100f19" } })).toEqual([
      `A (wall) by day: "white" is not #rrggbb or #rrggbbaa`,
    ]);
  });
});

describe("one frame", () => {
  it("refuses a colour that the palette doesn't have", () => {
    expect(checkFrame(frame(["KK", "KZ"]), PALETTE)).toEqual(["crate: no colour Z at 1,1"]);
  });

  it("refuses a row of another length", () => {
    expect(checkFrame(frame(["KK", "KKK"]), PALETTE)).toEqual(["crate: row 1 is 3 wide, the first row is 2"]);
  });

  it("refuses a pixel that stands alone, unless the grid marks it", () => {
    const grid = ["K...", "...K", "...K"];
    expect(checkFrame(frame(grid), PALETTE)).toEqual(["crate: a lone pixel at 0,0"]);
    expect(checkFrame(frame(grid, [[0, 0]]), PALETTE)).toEqual([]);
  });

  it("counts a corner as a neighbour, and a shadow as none", () => {
    expect(checkFrame(frame(["K..", ".K."]), PALETTE)).toEqual([]);
    expect(checkFrame(frame(["K..", ".x."]), PALETTE)).toEqual(["crate: a lone pixel at 0,0"]);
  });
});

describe("a character's frames", () => {
  const tall = { name: "stand", grid: ["...", ".K.", ".K.", ".K.", ".K.", "xxx"] };

  it("stand on one floor row, and the shadow under them isn't the floor", () => {
    const lifted = { name: "toward1", grid: [".K.", ".K.", ".K.", ".K.", "...", "xxx"] };
    expect(checkCharacter("helper", [tall, lifted], PALETTE)).toEqual([
      "helper: toward1 stands on row 3, stand on row 4",
    ]);
  });

  it("are one height, with one pixel for the step", () => {
    const step = { name: "toward1", grid: [".K.", ".K.", ".K.", ".K.", ".K.", "xxx"] };
    const short = { name: "toward2", grid: ["...", "...", "...", ".K.", ".K.", "xxx"] };
    expect(checkCharacter("helper", [tall, step, short], PALETTE)).toEqual(["helper: toward2 is 2 tall, stand is 4"]);
  });

  it("may sit when the pose is marked low, but still on the floor row", () => {
    const sits = { name: "asleep", low: true as const, grid: ["...", "...", "...", ".K.", ".K.", "xxx"] };
    const floats = { name: "asleep", low: true as const, grid: ["...", "...", ".K.", ".K.", "...", "xxx"] };
    expect(checkCharacter("helper", [tall, sits], PALETTE)).toEqual([]);
    expect(checkCharacter("helper", [tall, floats], PALETTE)).toEqual([
      "helper: asleep stands on row 3, stand on row 4",
    ]);
  });
});
