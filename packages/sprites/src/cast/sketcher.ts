import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import type { Look } from "../types.js";
import { HOLDS, HOLDS_AND_REACHES, PENCIL_AT_WORK } from "../working.js";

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
  hand: {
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
};
