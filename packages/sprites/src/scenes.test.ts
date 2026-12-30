import { describe, expect, it } from "vitest";

import {
  CAST,
  PALETTE,
  POSES,
  STANDS_AT,
  characterFrames,
  characterOf,
  checkCharacter,
  checkFrame,
  repertoireOf,
  sceneFrames,
} from "./index.js";
import drawn from "./scenes.json" with { type: "json" };

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

const scenesOf = (type: string) => repertoireOf(characterOf(type)).map(({ name }) => name);

describe("characterOf", () => {
  it.each([
    ["design-critic", "design-critic"],
    ["researcher", "researcher"],
    ["brief-writer", "brief-writer"],
    ["code-finder", "code-finder"],
    ["Explore", "researcher"],
    ["general-purpose", "helper"],
    ["constructor", "helper"],
    ["", "helper"],
  ])("gives an agent of the type %j the look of the %s", (type, name) => {
    expect(characterOf(type).name).toBe(name);
  });
});

describe("a repertoire", () => {
  it("begins with the gesture and the scenes of the trade, and ends with the three that everybody has", () => {
    expect(scenesOf("design-sketcher")).toEqual(["gesture", "paint", "swatch", "think", "ask", "cheer"]);
    expect(scenesOf("researcher")).toEqual(["gesture", "draw", "erase", "ponder", "think", "ask", "cheer"]);
    expect(scenesOf("anybody")).toEqual(["gesture", "tap", "scratch", "think", "ask", "cheer"]);
    expect(scenesOf("brief-builder")).toEqual(["gesture", "measure", "nod", "think", "ask", "cheer"]);
    expect(scenesOf("brief-writer")).toEqual(["gesture", "proof", "crumple", "think", "ask", "cheer"]);
    expect(scenesOf("code-finder")).toEqual(["gesture", "trace", "flag", "think", "ask", "cheer"]);
  });
});

describe.each(CAST.map((look) => [look.name, look] as const))("%s", (character, look) => {
  const repertoire = repertoireOf(look);
  const frames = sceneFrames(look, STANDS_AT);
  const own = characterFrames(POSES, look, STANDS_AT);

  it("has a gesture of two or three pictures, two scenes of its trade or more, and thinks, asks and cheers", () => {
    const gesture = repertoire.find(({ name }) => name === "gesture");
    const pictures = new Set(gesture?.steps.map(([pose]) => pose).filter((pose) => pose !== "stand"));
    expect([...pictures].toSorted()).toEqual(look.work?.map(({ name }) => name));
    const names = repertoire.map(({ name }) => name);
    expect(names).toEqual(expect.arrayContaining(["think", "ask", "cheer"]));
    const shared = ["gesture", "think", "ask", "cheer"];
    expect(new Set(names.filter((name) => !shared.includes(name))).size).toBeGreaterThanOrEqual(2);
  });

  it("has a picture for every step, and a step for every picture of a scene", () => {
    const steps = new Set(repertoire.flatMap((scene) => scene.steps.map(([pose]) => `${character}/${pose}`)));
    const names = [...own, ...frames].map(({ name }) => name);
    expect([...steps].filter((name) => !names.includes(name))).toEqual([]);
    expect(frames.map(({ name }) => name).filter((name) => !steps.has(name))).toEqual([]);
    expect(new Set(names).size).toBe(names.length);
  });

  it("moves for under two seconds in a scene, with three pictures at most, and cheers for under one", () => {
    for (const { name, steps } of repertoire.filter((scene) => scene.name !== "gesture")) {
      const total = steps.reduce((sum, [, ms]) => sum + ms, 0);
      expect(total, name).toBeLessThan(name === "cheer" ? 1000 : 2000);
      expect(new Set(steps.map(([pose]) => pose)).size, name).toBeLessThanOrEqual(3);
    }
  });

  it("stands at 16,29 in every scene, in pictures of 32x32 but for the three at the whiteboard, which are 44 wide", () => {
    for (const { name, grid, anchor } of frames) {
      const width = /^researcher\/(?:draw|erase|ponder)/.test(name) ? 44 : 32;
      expect([name, new Set(grid.map((row) => row.length)), grid.length, ...anchor]).toEqual([
        name,
        new Set([width]),
        32,
        16,
        29,
      ]);
    }
  });

  it("is, in every scene, the picture that scenes.json has the sha256 of", async () => {
    const hashes = await Promise.all(frames.map(async ({ name, grid }) => [name, await sha256(grid.join("\n"))]));
    const expected = Object.entries(drawn).filter(([name]) => name.startsWith(`${character}/`));
    expect(Object.fromEntries(hashes)).toEqual(Object.fromEntries(expected));
  });

  it("passes the checks in every scene, with its feet on the floor row and no taller than it stands", () => {
    const [stands] = characterFrames(POSES, look, STANDS_AT, { empty: true });
    const figures = [...(stands ? [stands] : []), ...sceneFrames(look, STANDS_AT, { empty: true })];
    expect(frames.flatMap((frame) => checkFrame(frame, PALETTE))).toEqual([]);
    expect(checkCharacter(character, figures, PALETTE)).toEqual([]);
  });
});
