import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import type { Look } from "../types.js";
import { HOLDS, HOLDS_AND_REACHES, NEAR_HOLDS, PENCIL_AT_WORK, STEPS_ASIDE, bodyWith } from "../working.js";

const HAT_TOWARD = `
....KKKKK........
..KKaCCaaKK......
.KaaCaaaaaaK.....
KllllllllllllK...
KlllllllllllllKK.
KKKLLLLLLLLLLLLLK
KTTKKLLLLLLLLLLLK
KTtTKKKKKKKKKKKK.
KTTtK............
KtTTK............
.KtK.............
..K..............
`
  .trim()
  .split("\n");

const HAT_AWAY = `
....KKKKK........
..KKaCCaaKK......
.KaaCaaaaaaK.....
KllllllllllllK...
KlllllllllllLLKK.
KTTTtTTTtTKKLLLLK
KTtTTTtTTTTKKLLLK
KTTTtTTTtTKKKKKK.
KtTTTTtTTTK......
.KTtTTTTtK.......
..KKtTTtKK.......
....KKKK.........
`
  .trim()
  .split("\n");

const THING = `
...KKKK...
.KKKTtKKK.
KnnKttKnnK
KnCCCCCCnK
KnCtttCCnK
KnCCCCCCnK
KnCttttC99
KnCCCCCC99
KnCtttCCnK
KnCCCCCCnK
KnnnnnnnnK
KKKKKKKKKK
`
  .trim()
  .split("\n");

const CLIPBOARD = `
...KKKK...
KKKKTtKKKK
KnnKttKnnK
KnCCCCCCnK
KnCtttCCnK
KnCCCCCCnK
KnCttttCnK
99CCCCCCnK
99CtttCCnK
KnCCCCCCnK
KnnnnnnnnK
KKKKKKKKKK
`
  .trim()
  .split("\n");

const PENCIL_POINTS = `
..........KK
........KKhK
......KKHhK.
.KKKKKHhKK..
K99999KK....
999999K.....
K9999K......
.KKKK.......
`
  .trim()
  .split("\n");

const PENCIL_TAPS = `
.........KKK
........KRRK
.......KHhK.
......KHhK..
.....KHhK...
..KKKHhK....
.K9999K.....
K99999K.....
K99999K.....
.KKKKK......
`
  .trim()
  .split("\n");

const PENCIL_LIFTED = `
..KKK.......
..KRRK......
...KHhK.....
...KhHK.....
....KHhK....
..KK99hK....
.K9999K.....
K99999K.....
K99999K.....
.KKKKK......
`
  .trim()
  .split("\n");

const BOARD_BEYOND = CLIPBOARD.map((row) => [...row].reverse().join(""));
const ONE_ARM = bodyWith(NEAR_HOLDS);

export const AUDITOR: Look = {
  name: "brief-auditor",
  slots: { 1: "l", 2: "l", 3: "H", 4: "C", 5: "T", 6: "d", 7: "K", 8: "K", 9: "a", D: "d" },
  head: headOf("a", "b", "T"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [0, -2] },
    away: { grid: HAT_AWAY, at: [0, -2] },
  },
  carries: { grid: THING, at: [-8, -6] },
  work: [
    { name: "work1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "above", at: [7, 14] } },
    { name: "work2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "below", at: [7, 14] } },
    { name: "work3", grid: STEPS_ASIDE, facing: "toward", head: [7, 5], carries: [8, 20] },
  ],
  scenePoses: [
    { name: "compare1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "board", at: [7, 14] } },
    {
      name: "compare2",
      grid: HOLDS_AND_REACHES,
      facing: "toward",
      head: [12, 4],
      hand: { item: "board", at: [7, 14] },
      holds: { grid: PENCIL_POINTS, at: [20, 12] },
    },
    { name: "drum1", grid: ONE_ARM, facing: "up", head: [9, 4], hand: { item: "tapped", at: [13, 11] } },
    { name: "drum2", grid: ONE_ARM, facing: "up", head: [9, 4], hand: { item: "raised", at: [13, 11] } },
  ],
  hand: {
    board: CLIPBOARD,
    tapped: stack(17, 16, [
      { grid: BOARD_BEYOND, at: [5, 0] },
      { grid: PENCIL_TAPS, at: [0, 1] },
    ]),
    raised: stack(17, 16, [
      { grid: BOARD_BEYOND, at: [5, 0] },
      { grid: PENCIL_LIFTED, at: [0, 1] },
    ]),

    above: stack(17, 12, [
      { grid: CLIPBOARD, at: [0, 0] },
      { grid: PENCIL_AT_WORK, at: [7, -1] },
    ]),
    below: stack(17, 12, [
      { grid: CLIPBOARD, at: [0, 0] },
      { grid: PENCIL_AT_WORK, at: [6, 3] },
    ]),
  },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 300],
        ["work2", 240],
        ["work1", 300],
        ["stand", 1000],
        ["work3", 520],
      ],
    },
    {
      name: "compare",
      steps: [
        ["compare1", 700],
        ["compare2", 800],
      ],
    },
    {
      name: "drum",
      steps: [
        ["drum1", 180],
        ["drum2", 180],
        ["drum1", 180],
        ["drum2", 180],
        ["drum1", 180],
        ["drum2", 600],
      ],
    },
  ],
};
