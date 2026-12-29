import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import { LOOKING } from "../looking.js";
import type { Look } from "../types.js";
import { HOLDS, NEAR_HOLDS, bodyWith } from "../working.js";

const HAT_TOWARD = `
........K....
......KKnK...
...KKKnnnKK..
..KnnmnmmmmK.
.KnmmmmmmmmmK
.KmmmmmmKmmKK
.KmmmKKK.KK..
`
  .trim()
  .split("\n");

const HAT_AWAY = `
....K........
...KnKK......
..KKnnnKKKK..
.KmmmmnmnnmK.
.KmmmmmmmmnmK
.KmmmmmmmmmmK
`
  .trim()
  .split("\n");

const TABLET = `
.KKKKKKKKKK.
KTTTTTTTTTTK
KTSSSSSSSSTK
KTSiiiSssSTK
KTSiHiSSSSTK
KTSLLLSssSTK
KTSSSSSSSSTK
99SssssssSTK
99SSSSSSSSTK
KTTTTTTTTTTK
.KKKKKKKKKK.
`
  .trim()
  .split("\n");

const FINGER = `
......KKK.
..KKKK99AK
.K99999AAK
..KKK999BK
....K99KK.
.....KK...
`
  .trim()
  .split("\n");

const LIT = `
PPPP
PssP
PPPP
`
  .trim()
  .split("\n");

const SCRATCHES = `
..KKKK....
.K9999KK..
K9K999AAK.
.K.K9KAABK
....K.KAAK
......K00K
......K45K
.....K445K
.....K445K
....K4445K
...K4445K.
..K4445K..
.44445K...
.4445K....
.455K.....
.KKK......
`
  .trim()
  .split("\n");

const SCRATCHES_ON = `
..........
..KKKK....
.K9999KKK.
K9K999AABK
.K.K9KKAAK
....K.K00K
......K45K
.....K445K
.....K445K
....K4445K
...K4445K.
..K4445K..
.44445K...
.4445K....
.455K.....
.KKK......
`
  .trim()
  .split("\n");

const ONE_ARM = bodyWith(NEAR_HOLDS);

export const HELPER: Look = {
  name: "helper",
  slots: { 1: "T", 2: "t", 3: "T", 4: "T", 5: "t", 6: "k", 7: "K", 8: "d", 9: "b", D: "t" },
  head: headOf("b", "n", "m"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [0, -2] },
    away: { grid: HAT_AWAY, at: [0, -2] },
  },
  work: LOOKING,
  scenePoses: [
    { name: "tap1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "tapped", at: [8, 12] } },
    { name: "tap2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "ready", at: [8, 12] } },
    {
      name: "scratch1",
      grid: ONE_ARM,
      facing: "toward",
      head: [9, 4],
      hand: { item: "tablet", at: [8, 14] },
      holds: { grid: SCRATCHES, at: [17, 2] },
    },
    {
      name: "scratch2",
      grid: ONE_ARM,
      facing: "toward",
      head: [9, 4],
      hand: { item: "tablet", at: [8, 14] },
      holds: { grid: SCRATCHES_ON, at: [17, 2] },
    },
  ],
  hand: {
    tablet: TABLET,
    ready: stack(20, 14, [
      { grid: TABLET, at: [0, 2] },
      { grid: FINGER, at: [8, 0] },
    ]),
    tapped: stack(20, 14, [
      { grid: TABLET, at: [0, 2] },
      { grid: LIT, at: [6, 5] },
      { grid: FINGER, at: [6, 3] },
    ]),
  },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 2200],
        ["work2", 1700],
        ["work1", 1300],
        ["stand", 900],
      ],
    },
    {
      name: "tap",
      steps: [
        ["tap1", 200],
        ["tap2", 300],
        ["tap1", 200],
        ["tap2", 500],
        ["tap1", 200],
      ],
    },
    {
      name: "scratch",
      steps: [
        ["scratch1", 220],
        ["scratch2", 220],
        ["scratch1", 220],
        ["scratch2", 220],
        ["scratch1", 500],
      ],
    },
  ],
};
