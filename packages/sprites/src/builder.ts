import { HAMMERING } from "./body.js";
import { stack } from "./compose.js";
import { headOf } from "./heads.js";
import type { Look } from "./types.js";
import { HOLDS, LIFTS, REACHES } from "./working.js";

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

const RULE = `
.KKKKK
.KHHHK
.KHHKK
.KHHHK
.KHKKK
.KHHHK
.KHHKK
.KHHHK
KKttKK
KHHHK.
KHHKK.
KHHHK.
KHKKK.
KHHHK.
KHHKK.
KHHHK.
KKttKK
.KHHHK
.KHHKK
.KHHHK
.KHKKK
.KHHHK
.KKKKK
`
  .trim()
  .split("\n");

const ON_THE_RULE = `
.KKK.
K999K
K9999
K999K
.KKK.
`
  .trim()
  .split("\n");

const PLAN = `
.KKKKKKKKKK....
KCCCCCCCCCKK...
KCCCCCCCCCKTK..
KCCiiiiiCCKKKK.
KCCiiiiiCCCCCK.
KCCiiiiiCCCCCK.
KCCCCCCCCCCCCK.
99CttttttttCC99
99CCCCCCCCCCC99
KCCtttttttCCCK.
KCCCCCCCCCCCCK.
KCCttttttttCCK.
KCCCCCCCCCCCCK.
.KKKKKKKKKKKK..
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
  scenePoses: [
    { name: "measure1", grid: REACHES, facing: "toward", head: [9, 4], hand: { item: "low", at: [23, 6] } },
    { name: "measure2", grid: LIFTS, facing: "toward", head: [10, 4], hand: { item: "high", at: [23, 6] } },
    { name: "nod1", grid: HOLDS, facing: "toward", head: [9, 4], hand: { item: "sheet", at: [7, 14] } },
    { name: "nod2", grid: HOLDS, facing: "toward", head: [10, 5], hand: { item: "sheet", at: [7, 14] } },
  ],
  hand: {
    low: stack(8, 23, [
      { grid: RULE, at: [2, 0] },
      { grid: ON_THE_RULE, at: [0, 9] },
    ]),
    high: stack(8, 23, [
      { grid: RULE, at: [2, 0] },
      { grid: ON_THE_RULE, at: [0, 4] },
    ]),
    sheet: PLAN,
    raised: HAMMER_RAISED,
    struck: HAMMER_STRUCK,
  },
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
    {
      name: "measure",
      steps: [
        ["measure1", 900],
        ["measure2", 800],
      ],
    },
    {
      name: "nod",
      steps: [
        ["nod1", 700],
        ["nod2", 250],
        ["nod1", 250],
        ["nod2", 250],
        ["nod1", 400],
      ],
    },
  ],
};
