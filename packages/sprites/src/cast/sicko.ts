import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import type { Look } from "../types.js";
import { FAR_REACHES, NEAR_HANGS, RUBS, bodyWith, moved } from "../working.js";

const HAT_TOWARD = `
......K...KK....K...
..K..KrK.KrK...KrK..
.KrK.KrrKrrK..KrrK..
.KrrKrrrrrrrKKrrK.K.
..KrrrrRrrrrrrrrKKrK
KKKrrRrrrrRrrrrrrrrK
KrrrrrrrRrrrrRrrrrK.
.KrRrrRrrrrrrrrrRrK.
..KrrrrrrrRrrrrrrrrK
KKrrRrrrKKrKKrKKrrrK
KrrrrrKK..K..K..KrK.
.KKrRrK..........KrK
..KrrrK...........K.
.KrRrrK.............
KrrKrrK.............
KKK.KrK.............
.....K..............
`
  .trim()
  .split("\n");

const HAT_AWAY = `
...K....KK...K......
..KrK...KrK.KrK..K..
..KrrK..KrrKrrK.KrK.
.K.KrrKKrrrrrrrKrrK.
KrKKrrrrrrrrRrrrrK..
KrrrrrrrrRrrrrRrrKKK
.KrrrrRrrrrRrrrrrrrK
.KrRrrrrrrrrrrRrrRK.
KrrrrrrrRrrrrrrrrK..
KrrrRrrrrrrRrrrRrrKK
.KrrrrrrRrrrrrrrrrrK
KrKrrRrrrrrRrrRrKKK.
.K.KrrrrrRrrrrrrK...
...KrRrKrrrKrrRrK...
..KrrKKrrKKrrKrrK...
..KKK.KrK.KrK.KrK...
.......K...K...K....
`
  .trim()
  .split("\n");

const THING = `
...KKKKKKKKK
..KrrrrCiiiK
.KrrrrrCiiiK
.KrrrrCiiiiK
KrrrrrCiii99
KrrrrCiiii99
KRRRRCjjjjK.
KKKKKKKKKK..
`
  .trim()
  .split("\n");

const ERASER = `
.KKKKKKK....
KiiiiCrrKK..
KiiiiCrrrrK.
KiiiiCrrrrrK
99iiiCrrrrrK
999iiCrrrrrK
.KKjjCrrrrrK
...KKKRRRRRK
.....KKKKKKK
`
  .trim()
  .split("\n");

const CRUMBS = `
r..rr.
rr....
...rr.
`
  .trim()
  .split("\n");

const GRIN = `
KCCCCCK
`
  .trim()
  .split("\n");

const PALM = `
44KKK.........
4440AAKKKKKK..
455BBAA99999K.
2KKKKBB99999K.
.....KKKKKKK..
`
  .trim()
  .split("\n");

const BLOWN = `
.......rK...
CCC......rr.
....KK...KK.
CCCKrrK.....
..KrRrrKrK..
.KrRrRrrK...
`
  .trim()
  .split("\n");

const BLOWN_AWAY = `
......rK..rr
CC......r.KK
.....rr.rK..
CCCC.KK...rK
........rr..
CC....rK.KK.
`
  .trim()
  .split("\n");

const LIPS = `
aK
aK
`
  .trim()
  .split("\n");

const DUSTPAN = `
.....KKKK...
....KnnK....
...KnnK.....
KKKnnK......
KjjKK.......
KijjKK......
KiijjjKKK...
KiiijjjjjKKK
KTTTTTTTTTTK
KKKKKKKKKKKK
`
  .trim()
  .split("\n");

const BROOM = `
...KnK...
...KnK...
...KnK...
...KnK...
...KnK...
...KnK...
...KnK...
...KnK...
...KnK...
...KnK...
...KnK...
..KRRRK..
.KHHhHhK.
.KHhHHhK.
KHHhHhHhK
KHhHHhHhK
KHhHhHHhK
KHhHhHHhK
KKKKKKKKK
`
  .trim()
  .split("\n");

const BROOM_SWUNG = `
......KnK
......KnK
......KnK
......KnK
.....KnK.
.....KnK.
.....KnK.
.....KnK.
....KnK..
....KnK..
....KnK..
..KRRRK..
.KHHhHhK.
.KHhHhK..
KHhHhHhK.
KHhHhHK..
KHhHhHK..
KHhHhK...
KKKKKK...
`
  .trim()
  .split("\n");

const SWEPT = `
r..rr.
rrrKrr
`
  .trim()
  .split("\n");

const BLOWS = moved(bodyWith(NEAR_HANGS), -3);
const SWEEPS = bodyWith(NEAR_HANGS, FAR_REACHES);
const SWEEPS_CLOSER = bodyWith(NEAR_HANGS);

export const SICKO: Look = {
  name: "comment-sicko",
  slots: { 1: "T", 2: "t", 3: "T", 4: "T", 5: "t", 6: "j", 7: "k", 8: "C", 9: "a", A: "a", B: "b", D: "t" },
  head: headOf("a", "b", "R"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-3, -4] },
    away: { grid: HAT_AWAY, at: [-4, -4] },
  },
  carries: { grid: THING, at: [-10, -5] },
  work: [
    {
      name: "work1",
      grid: RUBS,
      facing: "toward",
      head: [9, 4],
      hand: { item: "eraser", at: [20, 9] },
      holds: { grid: GRIN, at: [13, 12] },
    },
    {
      name: "work2",
      grid: RUBS,
      facing: "toward",
      head: [9, 5],
      hand: { item: "rubbed", at: [19, 11] },
      holds: { grid: GRIN, at: [13, 13] },
    },
  ],
  scenePoses: [
    { name: "blow1", grid: BLOWS, facing: "toward", head: [6, 4], hand: { item: "blown", at: [16, 10] } },
    { name: "blow2", grid: BLOWS, facing: "toward", head: [7, 5], hand: { item: "blownAway", at: [16, 10] } },
    { name: "sweep1", grid: SWEEPS, facing: "toward", head: [9, 4], hand: { item: "wide", at: [0, 0] } },
    { name: "sweep2", grid: SWEEPS_CLOSER, facing: "toward", head: [9, 5], hand: { item: "swept", at: [0, 0] } },
  ],
  hand: {
    blown: stack(16, 12, [
      { grid: PALM, at: [0, 5] },
      { grid: BLOWN, at: [4, 1] },
      { grid: LIPS, at: [1, 2] },
    ]),
    blownAway: stack(16, 12, [
      { grid: PALM, at: [0, 5] },
      { grid: BLOWN_AWAY, at: [4, 0] },
      { grid: LIPS, at: [2, 3] },
    ]),
    wide: stack(32, 32, [
      { grid: DUSTPAN, at: [2, 20] },
      { grid: ["99", "99"], at: [8, 19] },
      { grid: SWEPT, at: [15, 27] },
      { grid: BROOM, at: [22, 11] },
      { grid: ["999", "999"], at: [26, 16] },
    ]),
    swept: stack(32, 32, [
      { grid: DUSTPAN, at: [2, 20] },
      { grid: ["99", "99"], at: [8, 19] },
      { grid: SWEPT, at: [11, 26] },
      { grid: BROOM_SWUNG, at: [16, 11] },
      { grid: ["44KK.", "444K9", "45599", ".KKK."], at: [19, 15] },
    ]),

    eraser: ERASER,
    rubbed: stack(12, 13, [
      { grid: ERASER, at: [0, 0] },
      { grid: CRUMBS, at: [6, 10] },
    ]),
  },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 190],
        ["work2", 190],
        ["work1", 190],
        ["work2", 190],
        ["work1", 190],
        ["work2", 190],
        ["stand", 1100],
      ],
    },
    {
      name: "blow",
      steps: [
        ["blow1", 500],
        ["blow2", 500],
        ["blow1", 400],
        ["blow2", 400],
      ],
    },
    {
      name: "sweep",
      steps: [
        ["sweep1", 320],
        ["sweep2", 320],
        ["sweep1", 320],
        ["sweep2", 320],
      ],
    },
  ],
};
