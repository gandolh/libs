import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import type { Look } from "../types.js";
import { LIFTS, REACHES, RUBS } from "../working.js";

const HAT_TOWARD = `
....KKKKKKK..
..KKtTTttttK.
.KtTttttKKttK
.KTttttKaaKK.
.KttttKaaa...
.KttKK.......
.............
.............
......ttttt..
.............
...KKKKKKKK..
....KRRKRRK..
.....KKCKK...
.....KCCCK...
......KCK....
`
  .trim()
  .split("\n");

const HAT_AWAY = `
....KKKKKKK..
..KKttttTTKK.
.KttttttttTtK
.KtttttttttTK
`
  .trim()
  .split("\n");

const DUSTER = `
.KK.KK.KK.KK
KrrKrrKrrKrK
KrrCrrCrrCrK
.KrCrrCrrCrK
.KrrCrCrCrK.
.KRrCrCrCrK.
..KrrCCCrK..
..KRrrCrRK..
...KRrrRK...
...KRRRK....
...KnKK.....
..KnnK......
99nK........
999.........
KKK.........
`
  .trim()
  .split("\n");

const DUST = `
TT....C
....T.C
.C..T..
.CC....
`
  .trim()
  .split("\n");

const GLOVE = `
.KKKK.
KCCCCK
CCCCCK
CCCTK.
KKKK..
`
  .trim()
  .split("\n");

const FINGER_UP = `
.KKK....
KttKK...
KttCK...
KCCTK...
KCCTKKK.
KCCKCCCK
KCCCCCCK
KCCCCTTK
.KCCCTK.
`
  .trim()
  .split("\n");

const RUBBED_OFF = `
........
........
.KKKKK..
KCCKCCK.
KCKCCCCK
.KCCCCCK
KCCCCCTK
KCCCCTTK
.KCCCTK.
`
  .trim()
  .split("\n");

const FALLING = `
tt.
.t.
...
.tt
`
  .trim()
  .split("\n");

const LIGHT = `
...Y..Y
..Y..Y.
.Y..Y..
Y..Y...
`
  .trim()
  .split("\n");

const NUDGES = `
......C.C
.....C..C
.........
.KKKK....
KCCCCKKK.
CCCCCCCCK
KCCCTKKK.
.KKKK....
.........
.....C..C
......C.C
`
  .trim()
  .split("\n");

const WITHDRAWN = `
.KKK.
KCCCK
KCCCK
KCCTK
.KKK.
`
  .trim()
  .split("\n");

export const REVIEWER: Look = {
  name: "impeccable-finish-reviewer",
  slots: { 1: "K", 2: "K", 3: "C", 4: "k", 5: "K", 6: "t", 7: "K", 8: "K", 9: "C", D: "k" },
  head: headOf("a", "b", "t"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [0, -1] },
    away: { grid: HAT_AWAY, at: [0, -1] },
  },
  carries: { grid: DUSTER.map((row) => [...row].reverse().join("")), at: [-9, -12] },
  work: [
    { name: "work1", grid: RUBS, facing: "toward", head: [9, 4], hand: { item: "duster", at: [20, 2] } },
    { name: "work2", grid: RUBS, facing: "toward", head: [9, 4], hand: { item: "dusting", at: [20, 4] } },
    {
      name: "work3",
      grid: REACHES,
      facing: "toward",
      head: [9, 5],
      carries: [10, 20],
      hand: { item: "glove", at: [26, 14] },
    },
  ],
  scenePoses: [
    {
      name: "inspect1",
      grid: LIFTS,
      facing: "up",
      head: [9, 4],
      carries: [10, 20],
      hand: { item: "finger", at: [22, 0] },
    },
    {
      name: "inspect2",
      grid: LIFTS,
      facing: "toward",
      head: [10, 4],
      carries: [10, 20],
      hand: { item: "rubbed", at: [22, 0] },
    },
    {
      name: "straighten1",
      grid: REACHES,
      facing: "toward",
      head: [12, 5],
      carries: [10, 20],
      hand: { item: "nudged", at: [23, 11] },
    },
    {
      name: "straighten2",
      grid: RUBS,
      facing: "up",
      head: [8, 4],
      carries: [10, 20],
      hand: { item: "withdrawn", at: [21, 16] },
    },
  ],
  hand: {
    finger: stack(10, 14, [
      { grid: LIGHT, at: [3, 0] },
      { grid: FINGER_UP, at: [1, 5] },
    ]),
    rubbed: stack(10, 20, [
      { grid: LIGHT, at: [3, 0] },
      { grid: RUBBED_OFF, at: [1, 5] },
      { grid: FALLING, at: [6, 15] },
    ]),
    nudged: NUDGES,
    withdrawn: WITHDRAWN,

    duster: DUSTER,
    dusting: stack(12, 17, [
      { grid: DUSTER, at: [0, 0] },
      { grid: DUST, at: [5, 12] },
    ]),
    glove: GLOVE,
  },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 220],
        ["work2", 220],
        ["work1", 220],
        ["work2", 220],
        ["stand", 1000],
        ["work3", 850],
      ],
    },
    {
      name: "inspect",
      steps: [
        ["inspect1", 1000],
        ["inspect2", 700],
      ],
    },
    {
      name: "straighten",
      steps: [
        ["straighten1", 500],
        ["straighten2", 700],
        ["straighten1", 500],
      ],
    },
  ],
};
