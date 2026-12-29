import { expect, it } from "vitest";
import { JUDGE } from "./judge.js";

it("holds a blank card, at rest and held up", () => {
  const cards = [JUDGE.carries?.grid, JUDGE.hand?.up].map((grid) => grid?.slice(1, 8) ?? []);
  for (const card of cards) {
    const face = card.map((row) => row.replace(/^\.*K|K\.*$/g, ""));
    expect(new Set(face.join(""))).toEqual(new Set(["C", "T"]));
    expect(new Set(face.map((row) => row.length)).size).toBe(1);
  }
});
