import { HAMMERING } from "./body.js";
import { headOf } from "./heads.js";
import type { Look } from "./types.js";

const HAT_TOWARD = `
.....KKKKK.....
...KKHHHHHKK...
..KHHHhHHHHhK..
.KHHHHhHHHHhhK.
.KHHHHhHHHHhhK.
.KHHHhhHHHhhhhK
.KhhhhhhhhhhhhK
..KKKKKKKKKKKK.
`
  .trim()
  .split("\n");

const HAT_AWAY = `
.....KKKKK.....
...KKHHHHHKK...
..KHHHHhHHhhK..
.KHHHHHhHHhhhK.
.KHHHHHhHHhhhK.
.KHHHHHhhhhhhK.
.KhhhhhhhhhhhhK
..KKKKKKKKKKKK.
`
  .trim()
  .split("\n");

const HAMMER_RAISED = `
KKKKKKKKK
KTTTTTttK
KTTTTTttK
KKKKKnKKK
....KnK..
....KnK..
....KnK..
....KnK..
....KnK..
`
  .trim()
  .split("\n");

const HAMMER_STRUCK = `
KKKKKKKKK
KTTTTTttK
KTTTTTttK
KKKnKKKKK
..KnK....
..KnK....
..KnK....
`
  .trim()
  .split("\n");

/** A hard hat, a work vest with grey bands and a hammer. */
export const BUILDER: Look = {
  name: "brief-builder",
  slots: { 1: "H", 2: "h", 3: "t", 4: "i", 5: "j", 6: "j", 7: "k", 8: "d", 9: "a" },
  head: headOf("a", "b", "d"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-1, -2] },
    away: { grid: HAT_AWAY, at: [-1, -2] },
    down: { grid: HAT_TOWARD, at: [0, -1] },
  },
  work: HAMMERING,
  hand: { raised: HAMMER_RAISED, struck: HAMMER_STRUCK },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 380],
        ["work2", 180],
        ["work1", 320],
        ["work2", 180],
        ["stand", 800],
      ],
    },
  ],
};
