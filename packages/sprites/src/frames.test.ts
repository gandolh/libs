import { describe, expect, it } from "vitest";

import drawn from "./frames.json" with { type: "json" };
import {
  CAST,
  PALETTE,
  POSES,
  STANDS_AT,
  characterFrames,
  checkCharacter,
  checkFrame,
  checkPalette,
  posesOf,
} from "./index.js";

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

describe("the cast", () => {
  it("has the frames of frames.json and no other, each 32x32 and standing at 16,29", () => {
    const frames = CAST.flatMap((look) => characterFrames(POSES, look, STANDS_AT));
    expect(frames.map(({ name }) => name).toSorted()).toEqual(Object.keys(drawn).toSorted());
    for (const { name, grid, anchor } of frames) {
      expect([name, grid[0]?.length, grid.length, ...anchor]).toEqual([name, 32, 32, 16, 29]);
    }
  });

  it("wears a palette that passes its check", () => {
    expect(checkPalette(PALETTE)).toEqual([]);
  });
});

describe.each(CAST.map((look) => [look.name, look] as const))("%s", (character, look) => {
  const frames = characterFrames(POSES, look, STANDS_AT);

  it("is, on every pose, the picture that frames.json has the sha256 of", async () => {
    const hashes = await Promise.all(frames.map(async ({ name, grid }) => [name, await sha256(grid.join("\n"))]));
    const expected = Object.entries(drawn).filter(([name]) => name.startsWith(`${character}/`));
    expect(Object.fromEntries(hashes)).toEqual(Object.fromEntries(expected));
  });

  it("passes the checks on its frames and on its height and floor row", () => {
    const figures = characterFrames(POSES, look, STANDS_AT, { empty: true });
    const measured = posesOf(POSES, look).map((pose, i) => ({ ...pose, grid: figures[i]?.grid ?? [] }));
    expect(frames.flatMap((frame) => checkFrame(frame, PALETTE))).toEqual([]);
    expect(checkCharacter(character, measured, PALETTE)).toEqual([]);
  });
});
