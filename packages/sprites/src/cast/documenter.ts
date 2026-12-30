import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import type { Look } from "../types.js";
import { FAR_LIFTS, FAR_REACHES, HOLDS, NEAR_HOLDS, PENCIL_AT_WORK, bodyWith, moved } from "../working.js";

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

const REEL = `
.KKKKKKK..
KiiiiiiiK.
KiiHHHiiK.
KiHHHHHiKK
KiHHHHHiiK
KiHHHHHijK
KiiHHHiijK
KjjjjjjjjK
.KKK999KK.
`
  .trim()
  .split("\n");

const TAPE = `
KKKKKKKKKKKKKKKKKKKKK
HHHHHHHHHHHHHHHHHHHTK
KHhKHhKHhKHhKHhKHhKTK
KKKKKKKKKKKKKKKKKKKTK
...................KK
`
  .trim()
  .split("\n");

const ROCKER_LEFT = `
..KKKK......
.K9999K.....
.K99999K....
..KK99HKKKK.
KKKjKKKjjjjK
KjjjjjjjjjjK
KjjjjjjjjTTK
KTTjjjjTTKK.
.KKTTTTKK...
...KKKK.....
`
  .trim()
  .split("\n");

const ROCKER_RIGHT = `
...KKKK.....
..K9999K....
..K99999K...
.KKKK99HKK..
KjjjjKKKjKKK
KjjjjjjjjjjK
KTTjjjjjjjjK
.KKTTjjjjTTK
...KKTTTTKK.
.....KKKK...
`
  .trim()
  .split("\n");

const BLOTS = moved(bodyWith(NEAR_HOLDS, FAR_LIFTS), -4);
const SPREADS = bodyWith(NEAR_HOLDS, FAR_REACHES);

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
  scenePoses: [
    { name: "tape1", grid: SPREADS, facing: "toward", head: [9, 4], hand: { item: "tape", at: [1, 13] } },
    { name: "tape2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "noted", at: [2, 13] } },
    { name: "blot1", grid: BLOTS, facing: "toward", head: [5, 5], hand: { item: "blotted", at: [15, 11] } },
    { name: "blot2", grid: BLOTS, facing: "toward", head: [5, 5], hand: { item: "blottedOn", at: [15, 11] } },
  ],
  hand: {
    tape: stack(31, 10, [
      { grid: TAPE, at: [9, 4] },
      { grid: REEL, at: [0, 0] },
      { grid: ["99", "99"], at: [27, 3] },
    ]),
    noted: stack(21, 14, [
      { grid: OPEN_BOOK, at: [0, 2] },
      { grid: NEW_LINES, at: [10, 6] },
      { grid: PENCIL_AT_WORK, at: [11, 2] },
    ]),
    blotted: stack(17, 18, [
      { grid: OPEN_BOOK, at: [0, 7] },
      { grid: ROCKER_LEFT, at: [4, 0] },
    ]),
    blottedOn: stack(17, 18, [
      { grid: OPEN_BOOK, at: [0, 7] },
      { grid: ROCKER_RIGHT, at: [4, 0] },
    ]),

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
    {
      name: "tape",
      steps: [
        ["tape1", 1000],
        ["tape2", 800],
      ],
    },
    {
      name: "blot",
      steps: [
        ["blot1", 350],
        ["blot2", 350],
        ["blot1", 350],
        ["blot2", 350],
      ],
    },
  ],
};
