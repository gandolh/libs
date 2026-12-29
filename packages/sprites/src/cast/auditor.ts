import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import type { Look } from "../types.js";
import { HOLDS, PENCIL_AT_WORK, STEPS_ASIDE } from "../working.js";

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
  hand: {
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
  ],
};
