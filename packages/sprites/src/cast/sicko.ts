import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import type { Look } from "../types.js";
import { RUBS } from "../working.js";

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
  hand: {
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
  ],
};
