import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import type { Look } from "../types.js";
import { REACHES } from "../working.js";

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
  hand: {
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
  ],
};
