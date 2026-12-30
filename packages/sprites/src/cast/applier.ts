import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import type { Look } from "../types.js";
import { FAR_HANGS, FAR_LIFTS, NEAR_HOLDS, REACHES, bodyWith } from "../working.js";

const HAT_TOWARD = `
.............
...KKKKKKK...
.KKddKddddKK.
KdddddKdddddK
KddddKKKddddK
KdddK...KKddK
.KKK......KK.
.............
......d....d.
......dddddd.
.......d..d..
`
  .trim()
  .split("\n");

const HAT_AWAY = `
.............
...KKKKKKK...
.KKdddKdddKK.
KdddddKdddddK
KdddddKdddddK
KdddddKdddddK
.KKKKKKKKKKK.
`
  .trim()
  .split("\n");

const THING = `
.KKKK.....
KjkkkK....
KjkkkK....
KjkkkKK...
KjkkkKhK..
KjkkkKhK..
KjkkkKhK..
KjkkkKK...
KHHHhK....
KjkkkK....
KjkkkKK...
KjkkkKb99.
KjkkkKb99.
KkkkkKK...
.KTTK.....
.KTKtK....
..KTK.....
..KKK.....
...K......
`
  .trim()
  .split("\n");

const PEN = `
.KKKK..
KjkkkK.
KjkkkK.
KjkkkK.
KHHHhK.
KjkkkK.
KjkkkK.
99kkkK.
999kkK.
99kkkK.
.KTTTK.
.KTKTK.
.KTKTK.
..KTK..
..KTK..
...K...
`
  .trim()
  .split("\n");

const INK = `
..KKKKKK..
..KTTTTK..
...KKKK...
.KKTTTTKK.
KTTTTTTTTK
KjjjjjjjTK
KjjjjjjjjK
KjjCCjjjjK
KjjCCjjjjK
KkjjjjjjkK
.KKKKKKKK.
`
  .trim()
  .split("\n");

const SHEET = `
KKKKKKKKKKK
KCCCCCCCCCK
KCttttttCCK
KCCCCCCCCCK
KCCjjjjCCCK
KCCCjjjjCCK
KCCCCCCCCCK
KCCCCCCCC99
KCttttCCC99
KCCCCCCCCCK
KKKKKKKKKKK
`
  .trim()
  .split("\n");

const BLOTTER = `
.......KKKK..
KKKKKKK9999K.
AAAAAA99999KK
BBBBBB99999rK
KKKKKKKrrrrRK
.....KRRRRRRK
.....KKKKKKKK
`
  .trim()
  .split("\n");

const BREATH = `
CCCC..
......
..CCCC
......
CCC...
`
  .trim()
  .split("\n");

const DIPS = bodyWith(NEAR_HOLDS, FAR_LIFTS);
const DRIES = bodyWith(NEAR_HOLDS, FAR_HANGS);

export const APPLIER: Look = {
  name: "impeccable-manual-edit-applier",
  slots: { 1: "m", 2: "d", 3: "H", 4: "C", 5: "T", 6: "t", 7: "K", 8: "d", 9: "b", 0: "j", D: "d" },
  head: headOf("b", "n", "d"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [0, -2] },
    away: { grid: HAT_AWAY, at: [0, -2] },
  },
  carries: { grid: THING, at: [-7, -11] },
  work: [
    { name: "work1", grid: REACHES, facing: "toward", head: [9, 4], hand: { item: "pen", at: [24, 5] } },
    { name: "work2", grid: REACHES, facing: "toward", head: [9, 5], hand: { item: "mark", at: [24, 8] } },
  ],
  scenePoses: [
    { name: "dip1", grid: DIPS, facing: "toward", head: [9, 5], hand: { item: "dipped", at: [17, 0] } },
    { name: "dip2", grid: DIPS, facing: "toward", head: [9, 4], hand: { item: "lifted", at: [17, 0] } },
    { name: "dry1", grid: DRIES, facing: "toward", head: [9, 5], hand: { item: "blotted", at: [16, 10] } },
    { name: "dry2", grid: DRIES, facing: "toward", head: [10, 5], hand: { item: "blown", at: [16, 10] } },
  ],
  hand: {
    dipped: stack(15, 30, [
      { grid: PEN, at: [4, 4] },
      { grid: INK, at: [2, 18] },
    ]),
    lifted: stack(15, 30, [
      { grid: PEN, at: [4, 0] },
      { grid: INK, at: [2, 18] },
    ]),
    blotted: stack(16, 17, [
      { grid: SHEET, at: [4, 5] },
      { grid: BLOTTER, at: [0, 6] },
    ]),
    blown: stack(16, 17, [
      { grid: SHEET, at: [4, 6] },
      { grid: BREATH, at: [6, 1] },
    ]),

    pen: PEN,
    mark: stack(8, 18, [
      { grid: PEN, at: [0, 0] },
      { grid: ["jjjj", ".jj."], at: [1, 16] },
    ]),
  },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 1000],
        ["work2", 500],
        ["stand", 1100],
      ],
    },
    {
      name: "dip",
      steps: [
        ["dip1", 600],
        ["dip2", 700],
      ],
    },
    {
      name: "dry",
      steps: [
        ["dry1", 700],
        ["dry2", 900],
      ],
    },
  ],
};
