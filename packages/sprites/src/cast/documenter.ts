import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import type { Look } from "../types.js";
import { HOLDS, PENCIL_AT_WORK } from "../working.js";

const HAT_TOWARD = `
....KKKKKKK....
..KKHHHHHhHKK..
.KHHHhHHHHhHHK.
.KHHhHHHHHHhHK.
KHHhHHHHHHHHhHK
KHHhHHhHHhHHhHK
KHhHHKKhKKhKHHK
KHhHhK..K..KhHK
KHHhHK.....KHhK
KHHhHK.....KHK.
KHhHHK......K..
KHHhHK.........
KKHHhK.........
..KKK..........
`
  .trim()
  .split("\n");

const HAT_AWAY = `
....KKKKKKK....
..KKHhHHHHHKK..
.KHHhHHHhHHHHK.
.KHhHHHHHhHHHK.
KHHhHHHHHHhHHHK
KHhHHHhHHHhHHhK
KHhHHHhHHHHhHhK
KHhHHhHHhHHhHhK
KHHhHhHHhHHhHHK
KHHhHHhHHhHhHHK
KHHhHHhHHhHHhHK
KHhHHhHHhHHhHHK
KKHHhHHhHHhHHKK
..KKKKKKKKKKK..
`
  .trim()
  .split("\n");

const THING = `
KKKKKKKKKKK.
KkRRRRRRRCK.
KkRRHHHRRCTK
KkRRHHHRRCTK
KkRRRRRRRCTK
KkRHHHHHRC9K
KkRRRRRRRC99
KkRRRRRRRC99
KkRRRRRRRCTK
KkkkkkkkkCTK
KKCCCCCCCCTK
.KKKKKKKKKKK
`
  .trim()
  .split("\n");

const OPEN_BOOK = `
.KKKKKKK.KKKKKK.
KRCCCCCCKCCCCCRK
KRCttttCKCttttRK
KRCCCCCCKCCCCCRK
KRCtttCCKCCCCCRK
KRCCCCCCKCCCCCRK
99CttttCKCCCCCRK
99CCCCCCKCCCCCRK
KRRRRRRRKRRRRRRK
.KKKKKKKKKKKKKK.
`
  .trim()
  .split("\n");

const NEW_LINES = `
ttt.
....
tttt
`
  .trim()
  .split("\n");

export const DOCUMENTER: Look = {
  name: "impeccable-documenter",
  slots: { 1: "l", 2: "l", 3: "C", 4: "L", 5: "l", 6: "k", 7: "K", 8: "d", 9: "b", D: "l" },
  head: headOf("b", "n", "H"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-1, -2] },
    away: { grid: HAT_AWAY, at: [-1, -2] },
  },
  carries: { grid: THING, at: [-10, -7] },
  work: [
    { name: "work1", grid: HOLDS, facing: "toward", head: [9, 4], hand: { item: "begun", at: [2, 15] } },
    { name: "work2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "further", at: [2, 15] } },
  ],
  hand: {
    begun: stack(21, 12, [
      { grid: OPEN_BOOK, at: [0, 0] },
      { grid: PENCIL_AT_WORK, at: [11, -2] },
    ]),
    further: stack(21, 12, [
      { grid: OPEN_BOOK, at: [0, 0] },
      { grid: NEW_LINES, at: [10, 4] },
      { grid: PENCIL_AT_WORK, at: [11, 1] },
    ]),
  },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 850],
        ["work2", 850],
        ["stand", 1000],
      ],
    },
  ],
};
