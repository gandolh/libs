import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import { HAND_ON_CHIN } from "../looking.js";
import type { Grid, Look } from "../types.js";
import { FAR_HANGS, HOLDS, LIFTS, NEAR_LIFTS, bodyWith } from "../working.js";

const HAT_TOWARD = `
...KKKKKKKKK...
..KCCTCCTCCTK..
.KCTCCTCCTCCCK.
.KCCTCCTCCTCCK.
.KTCCTKKKKKCTK.
.KCCTK.....KCK.
.KCTCK.....KTK.
.KCCTK......K..
.KTCCK.........
.KCCTK.........
.KCTCK.........
.KCCTKKKKKK....
..KKKKCCKCCK...
.....KCCKCCK...
......KKKKK....
`
  .trim()
  .split("\n");

const HAT_AWAY = `
...KKKKKKKKK...
..KTCCTCCTCCK..
.KCCTCCTCCTCTK.
.KCTCCTCCTCCCK.
.KCCTCCTCCTCTK.
.KTCCTCCTCCTCK.
.KCCTCCTCCTCCK.
.KCTCCTCCTCCTK.
.KCCTCCTCCTCCK.
.KTCCTCCTCCTCK.
.KCCTCCTCCTCCK.
.KTCCTCCTCCTCK.
..KKKKKKKKKKK..
`
  .trim()
  .split("\n");

const THING = `
.KKKKKKKK....
KCCCCCCCCK...
KCCCCCCCCK...
KCCCCCCCCK...
KCCCCCCCCK...
KCCCCCCCCK...
KTCCCCCCTK...
KTTTTTTTTK...
.KKKKKKKK....
....KnmK.....
.....KnmK....
......KnmK...
.......KnmK..
........Kn99.
.........K99.
`
  .trim()
  .split("\n");

const CARD_UP = `
.KKKKKKKKKK
KCCCCCCCCCK
KCCCCCCCCCK
KCCCCCCCCCK
KCCCCCCCCCK
KCCCCCCCCCK
KCCCCCCCCCK
KTCCCCCCCTK
KTTTTTTTTTK
.KKKKKKKKK.
....KnmK...
....KnmK...
....99mK...
....999K...
....KKK....
`
  .trim()
  .split("\n");

const SKIRT = `
..KK6666666K.
..K666666667K
..K666666667K
.K6666666677K
.K6666666677K
.K6666666677K
.KKKKKKKKKKKK
`
  .trim()
  .split("\n");

const FRAME = `
KKKKKKKKK
KnnnnnnnK
KniiiiimK
KniiCiimK
KniLiiimK
KnLLLiLmK
KnLLLLLmK
KmmmmmmmK
KKKKKKKKK
`
  .trim()
  .split("\n");

const OTHER_FRAME = `
KKKKKKKKK
KnnnnnnnK
KnCCCCCmK
KnCRRCCmK
KnCRRCCmK
KnCCCiCmK
KnCCiiimK
KmmmmmmmK
KKKKKKKKK
`
  .trim()
  .split("\n");

const FRAME_BACK = `
KKKKKKKKK
KmmmmmmmK
KmddtddmK
KmdtTtdmK
KmdddddmK
KmdddddmK
KmdddddmK
KmmmmmmmK
KKKKKKKKK
`
  .trim()
  .split("\n");

const LEFT_UP = bodyWith(NEAR_LIFTS, FAR_HANGS);
const HAND: Grid = ["999", "999"];
const inHands = (left: Grid, right: Grid) =>
  stack(20, 13, [
    { grid: left, at: [0, 0] },
    { grid: right, at: [10, 0] },
    { grid: HAND, at: [0, 6] },
    { grid: HAND, at: [16, 6] },
  ]);

export const JUDGE: Look = {
  name: "design-judge",
  slots: { 1: "k", 2: "K", 3: "K", 4: "k", 5: "K", 6: "k", 7: "K", 8: "K", 9: "b", D: "k" },
  head: headOf("b", "n", "T"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-1, -1] },
    away: { grid: HAT_AWAY, at: [-1, -1] },
  },
  skirt: { grid: SKIRT, at: [1, 18] },
  carries: { grid: THING, at: [-10, -14] },
  work: [
    { name: "work1", grid: LIFTS, facing: "toward", head: [9, 4], hand: { item: "up", at: [20, 0] } },
    { name: "work2", grid: HAND_ON_CHIN, facing: "toward", head: [9, 4], carries: [10, 20] },
  ],
  scenePoses: [
    { name: "weigh1", grid: LEFT_UP, facing: "toward", head: [9, 4], hand: { item: "leftUp", at: [0, 0] } },
    { name: "weigh2", grid: LIFTS, facing: "toward", head: [10, 4], hand: { item: "rightUp", at: [0, 0] } },
    { name: "turn1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "oneTurned", at: [6, 15] } },
    { name: "turn2", grid: HOLDS, facing: "toward", head: [9, 4], hand: { item: "turned", at: [6, 16] } },
  ],
  hand: {
    leftUp: stack(32, 32, [
      { grid: FRAME, at: [0, 4] },
      { grid: ["9999", "9999"], at: [3, 11] },
      { grid: OTHER_FRAME, at: [22, 17] },
      { grid: ["999", "999"], at: [21, 19] },
    ]),
    rightUp: stack(32, 32, [
      { grid: FRAME, at: [1, 17] },
      { grid: ["999", "999"], at: [8, 19] },
      { grid: OTHER_FRAME, at: [23, 4] },
      { grid: ["9999", "9999"], at: [25, 11] },
    ]),
    oneTurned: inHands(FRAME, FRAME_BACK),
    turned: inHands(FRAME_BACK, FRAME_BACK),
    up: CARD_UP,
  },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 1100],
        ["stand", 1100],
        ["work2", 700],
      ],
    },
    {
      name: "weigh",
      steps: [
        ["weigh1", 850],
        ["weigh2", 850],
      ],
    },
    {
      name: "turn",
      steps: [
        ["turn1", 600],
        ["turn2", 900],
      ],
    },
  ],
};
