import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import type { Grid, Look, Placement } from "../types.js";
import { HOLDS, HOLDS_AND_REACHES, NEAR_HANGS, PENCIL_AT_WORK, bodyWith } from "../working.js";

const HAT_TOWARD = `
..........K.
.........KRK
....KKK.KRK.
...KmmmKHK..
..KnnnKHK...
.KmnnKHKmd..
.KmmKHKmmd..
.KmKHKmmdd..
..KHKmmdd...
.KnKmmdK....
KdK.KKK.....
.K..........
`
  .trim()
  .split("\n");

const HAT_AWAY = `
..........K.
.........KRK
....KKK.KRK.
...KmmmKHK..
..KnnnKHK...
.KmnnKHKmd..
.KmmKHKmmd..
.KmKHKmmdd..
..KHKmmdd...
.KnKmmdd....
KdK.ddd.....
.K..........
`
  .trim()
  .split("\n");

const THING = `
.KtKtKtKtKK.
KCCCCCCCCCK.
KCCCCrrCCCK.
KCCCrCCrCCK.
KCCCrCCrCCK.
KCllCrrCjC9.
KCCllCCjjC99
KCCCllljjC99
KCCCCCCCCCK.
KKKKKKKKKKK.
`
  .trim()
  .split("\n");

const PAD = `
.KtKtKtKtKtKK
KCCCCCCCCCCCK
KCCrrCCCCCCCK
KCrrrrCCCCCCK
KCrrrrCCCCCCK
KCCrrCCCCCCCK
KllClCCCCCCCK
KClllCCCCCCCK
99CCCCCCCCCCK
99CCCCCCCCCCK
KKKKKKKKKKKKK
`
  .trim()
  .split("\n");

const PENCIL_UP = `
.K..
KnK.
KHK.
KHK.
KHK.
KHK.
KHK.
999K
9999
K99K
KRK.
.K..
`
  .trim()
  .split("\n");

const EASEL = `
......KKKK..
......KnmK..
..KK..KnmK..
..KCKKKnmK..
..KCCCKK....
..KCCCCCKK..
..KCCCCCCCKK
..KCCCCCCCCK
..KCCCCCCCCK
..KCCCCCCCCK
..KCCCCCCCCK
..KCCCCCCCCK
..KCCCCCCCCK
..KCCCCCCCCK
..KCCCCCCCCK
..KCCCCCCCCK
..KKCCCCCCCK
..nnKKCCCCCK
.KKKnnKKCCCK
.KnmKKnnKKCK
.KnmK.KKnnKK
.KnmK..KKKnn
.KnmK..KnmKK
.KnmK...KnmK
KnmK....KnmK
KnmK....KnmK
KnmK....KnmK
KKKK....KnmK
........KKKK
`
  .trim()
  .split("\n");

const LANDSCAPE = `
i.......
iii.....
iiiii...
iiiiiii.
.iiiiiii
.iiiiiii
...iiiii
.....i.i
L.......
LLLLL...
LLLLLLLL
lLlLLLLL
lllllllL
.lllllll
...lllll
.....lll
.......l
`
  .trim()
  .split("\n");

const SKY_BEGUN = `
i.......
iii.....
iiiii...
iiiiiii.
.i.i.iii
.......i
........
........
L.......
LLLLL...
LLLLLLLL
lLlLLLLL
lllllllL
.lllllll
...lllll
.....lll
.......l
`
  .trim()
  .split("\n");

const PAINTS = `
...........KKK.
..........KjjjK
..........KjjjK
..........KTjK.
.........KnKK..
.......KKnK....
......K99KK....
.....K9999K....
.....K999AK....
.....KAAKK.....
.....KAABK.....
.....KAABK.....
.44KK000K......
4444445K.......
124455K........
.2KKKK.........
`
  .trim()
  .split("\n");

const PAINTS_FURTHER = `
.............KKK.
............KjjjK
............KjjjK
............KTjK.
...........KnKK..
.........KKnK....
........K99KK....
.......K9999K....
......KA999K.....
.....KAAAKK......
.....KAABK.......
.....KAABK.......
.44KK000K........
4444445K.........
124455K..........
.2KKKK...........
`
  .trim()
  .split("\n");

const SWATCH = `
.......KKK......
......KRRRKK....
......KRRRHHK...
......KRRHHHjK..
......KRRHHjjjK.
......KRRHjjjjK.
.......KKjjjjLLK
......K99KLLLLLK
.....K9999KLLLLK
.....K999KKKKKK.
.....KAABK......
.44KK000K.......
4444445K........
124455K.........
.2KKKK..........
`
  .trim()
  .split("\n");

const SWATCH_NARROWER = `
.........K.....
........KRKK...
........KRRHK..
........KRHHjK.
.......KRRHjjjK
.......KRHjjLLK
.......KKjjLLLK
......K99KLKKK.
.....K9999K....
.....K999K.....
.....KAABK.....
.44KK000K......
4444445K.......
124455K........
.2KKKK.........
`
  .trim()
  .split("\n");

const easelWith = (picture: Placement): Grid => stack(12, 29, [{ grid: EASEL, at: [0, 0] }, picture]);

const AT_THE_EASEL = stack(32, 32, [{ grid: bodyWith(NEAR_HANGS), at: [-3, 0] }]);

export const SKETCHER: Look = {
  name: "design-sketcher",
  slots: { 1: "L", 2: "l", 3: "L", 4: "L", 5: "l", 6: "R", 7: "K", 8: "d", 9: "a", D: "l" },
  head: headOf("a", "b", "m"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-6, -4] },
    away: { grid: HAT_AWAY, at: [0, -4] },
  },
  carries: { grid: THING, at: [-10, -5] },
  work: [
    { name: "work1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "low", at: [6, 15] } },
    { name: "work2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "high", at: [6, 15] } },
    {
      name: "work3",
      grid: HOLDS_AND_REACHES,
      facing: "toward",
      head: [9, 4],
      hand: { item: "pad", at: [3, 15] },
      holds: { grid: PENCIL_UP, at: [26, 8] },
    },
  ],
  scenePoses: [
    {
      name: "paint1",
      grid: AT_THE_EASEL,
      facing: "toward",
      head: [6, 4],
      hand: { item: "begun", at: [20, 0] },
      holds: { grid: PAINTS_FURTHER, at: [15, 4] },
    },
    {
      name: "paint2",
      grid: AT_THE_EASEL,
      facing: "toward",
      head: [6, 4],
      hand: { item: "painted", at: [20, 0] },
      holds: { grid: PAINTS, at: [15, 4] },
    },
    {
      name: "swatch1",
      grid: AT_THE_EASEL,
      facing: "toward",
      head: [6, 4],
      hand: { item: "easel", at: [20, 0] },
      holds: { grid: SWATCH, at: [15, 5] },
    },
    {
      name: "swatch2",
      grid: AT_THE_EASEL,
      facing: "toward",
      head: [5, 4],
      hand: { item: "easel", at: [20, 0] },
      holds: { grid: SWATCH_NARROWER, at: [15, 5] },
    },
  ],
  hand: {
    easel: EASEL,
    painted: easelWith({ grid: LANDSCAPE, at: [3, 3] }),
    begun: easelWith({ grid: SKY_BEGUN, at: [3, 3] }),
    pad: PAD,
    low: stack(17, 11, [
      { grid: PAD, at: [0, 0] },
      { grid: PENCIL_AT_WORK, at: [7, 1] },
    ]),
    high: stack(17, 11, [
      { grid: PAD, at: [0, 0] },
      { grid: PENCIL_AT_WORK, at: [5, -1] },
    ]),
  },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 280],
        ["work2", 260],
        ["work1", 280],
        ["stand", 1000],
        ["work3", 800],
      ],
    },
    {
      name: "paint",
      steps: [
        ["paint1", 420],
        ["paint2", 380],
        ["paint1", 420],
        ["paint2", 380],
      ],
    },
    {
      name: "swatch",
      steps: [
        ["swatch1", 1000],
        ["swatch2", 700],
      ],
    },
  ],
};
