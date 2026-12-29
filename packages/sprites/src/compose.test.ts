import { describe, expect, it } from "vitest";
import { characterFrames, stack } from "./compose.js";
import type { Look, Pose } from "./types.js";

describe("stack", () => {
  it("draws later layers over earlier ones and leaves the rest as it was", () => {
    expect(
      stack(4, 3, [
        { grid: ["aaa", "aaa"], at: [0, 0] },
        { grid: ["b.", ".b"], at: [2, 1] },
      ]),
    ).toEqual(["aaa.", "aab.", "...b"]);
  });

  it("cuts off what falls outside", () => {
    expect(stack(2, 2, [{ grid: ["abc", "def", "ghi"], at: [-1, -1] }])).toEqual(["ef", "hi"]);
  });
});

describe("characterFrames", () => {
  const standing: Pose = { name: "stand", grid: ["....", "....", ".12."], facing: "toward", head: [1, 1] };
  const poses: Pose[] = [
    standing,
    { name: "work1", grid: ["....", "....", ".12."], facing: "away", head: [1, 0], hand: { item: "up", at: [3, 0] } },
  ];
  const look: Look = {
    name: "helper",
    slots: { "1": "R", "2": "k" },
    head: { toward: ["ab"], away: ["bb"], down: ["aa"] },
    hat: {
      toward: { grid: ["HH"], at: [0, -1] },
      away: { grid: ["hh"], at: [0, 1] },
      down: { grid: ["H"], at: [0, 0] },
    },
    hand: { up: ["T", "n"] },
  };

  it("puts the look's own colours in the body's slots, with the head and hat the pose faces", () => {
    const [stand, work] = characterFrames(poses, look, [1, 2]);
    expect(stand).toMatchObject({ name: "helper/stand", grid: [".HH.", ".ab.", ".Rk."], anchor: [1, 2] });
    expect(work).toMatchObject({ name: "helper/work1", grid: [".bbT", ".hhn", ".Rk."] });
  });

  it("refuses a pose that names a slot or a thing the look doesn't have", () => {
    const pose = (over: Partial<Pose>): Pose[] => [{ ...standing, ...over }];
    expect(() => characterFrames(pose({ grid: ["9..."] }), look, [1, 2])).toThrow("helper/stand: no colour for slot 9");
    expect(() => characterFrames(pose({ hand: { item: "down", at: [0, 0] } }), look, [1, 2])).toThrow(
      "helper/stand: nothing drawn for down",
    );
  });

  describe("with a skirt, a thing to carry and work of its own", () => {
    const dressed: Look = {
      ...look,
      hat: { toward: { grid: ["HH"], at: [0, -1] }, away: { grid: ["hh"], at: [0, 1] } },
      skirt: { grid: ["LL"], at: [0, 1] },
      carries: { grid: ["nT"], at: [-1, 0] },
      work: [{ name: "work2", grid: ["....", "....", "...."], facing: "toward", head: [2, 1] }],
    };
    const pose = (over: Partial<Pose>): Pose => ({
      name: "stand",
      grid: ["......", "......", "......"],
      facing: "toward",
      head: [2, 1],
      ...over,
    });
    const drawn = (over: Partial<Pose>, options?: { empty: boolean }) =>
      characterFrames([pose(over)], dressed, [1, 2], options)[0]?.grid;

    it("puts the skirt under the head, and leaves it off when the character sits", () => {
      expect(drawn({})).toEqual(["..HH..", "..ab..", "..LL.."]);
      expect(drawn({ low: true })).toEqual(["..HH..", "..ab..", "......"]);
    });

    it("wears the hat of the front when the look has none for sleeping", () => {
      expect(drawn({ facing: "down", low: true })).toEqual(["..HH..", "..aa..", "......"]);
    });

    it("hangs the thing from the hand, and turns it round about the hand when seen from behind", () => {
      expect(drawn({ carries: [1, 2], low: true })?.[2]).toBe("nT....");
      expect(drawn({ facing: "away", carries: [1, 2], low: true })?.[2]).toBe("..Tn..");
      expect(drawn({ carries: [1, 2], low: true }, { empty: true })?.[2]).toBe("......");
    });

    it("draws what everybody holds last, in the character's own colours", () => {
      expect(drawn({ holds: { grid: ["C1"], at: [2, 1] } })?.[1]).toBe("..CR..");
    });

    it("adds its own work after what everybody does", () => {
      const names = (who: Look) => characterFrames([pose({})], who, [1, 2]).map(({ name }) => name);
      expect(names(dressed)).toEqual(["helper/stand", "helper/work2"]);
      expect(names(look)).toEqual(["helper/stand"]);
    });
  });

  it("wears a plain sleeve and waist where the look names no colour for them", () => {
    const plain = { ...look, slots: { 3: "t", 4: "i", 5: "j" } };
    const rolled = { ...look, slots: { 3: "t", 4: "i", 5: "j", 0: "R", A: "a", B: "b", D: "d" } };
    const arm: Pose[] = [{ name: "stand", grid: ["....", "....", "0ABD"], facing: "toward", head: [0, 1] }];
    expect(characterFrames(arm, plain, [0, 0])[0]?.grid[2]).toBe("iijt");
    expect(characterFrames(arm, rolled, [0, 0])[0]?.grid[2]).toBe("Rabd");
  });
});
