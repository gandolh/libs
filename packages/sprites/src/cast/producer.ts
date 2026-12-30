import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import type { Look } from "../types.js";
import { HOLDS, LIFTS, RUBS } from "../working.js";

const HAT_TOWARD = `
....KKKKKKKK....
..KKkkKKkkKKKK..
.KkkKKkkKKkkKKK.
KKkKKKKKKKKkKKKK
KkkKKkkKKkkKKkkK
KkKKkkKKkkKKkkKK
KKKkkKKKKKKKKKKK
KkkKKKK....KKkKK
KkKKK........KK.
KKKkK...........
KkkKK...........
.KKK............
`
  .trim()
  .split("\n");

const HAT_AWAY = `
....KKKKKKKK....
..KKKKkkKKkkKK..
.KKKkkKKkkKKkkK.
KKKKkKKKKKKKKkKK
KkkKKkkKKkkKKkkK
KKkkKKkkKKkkKKkK
KKKKKKKKKkkKKKKK
KKkKKkkKKKKKkkKK
.KKkkKKkkKKkkKK.
.KKKKKkkKKkKKKK.
..KKkKKKKkkKKK..
....KKKKKKKK....
`
  .trim()
  .split("\n");

const THING = `
...KKKKKK...
.KKnnnnnnKK.
KnRRnnjjnnnK
KnRRnnjjnHHK
KnnnnnnnnHH9
KnLLnnKKnn99
KnLLnnKKnn99
.KnnCCnnnnK.
..KKKKKKKK..
`
  .trim()
  .split("\n");

const SKIRT = `
..CCCCCCT.
.KCRRCCCTK
.KCRCCjjTK
.KCCHHCjTK
.KCCHCCCTK
..KKKKKKK.
`
  .trim()
  .split("\n");

const BRUSH_UP = `
......KKK.
.....KRRRK
....KRrRRK
....KRRRRK
...KTTRKK.
..KnnTK...
.KnnKK....
999K......
9999......
.KKK......
`
  .trim()
  .split("\n");

const BRUSH_DOWN = `
9KK........
99nKKK.....
999nnnKKKK.
.KKnnTTRRRK
...KKTRRrRK
.....KRRRRK
......KRRK.
.......KK..
`
  .trim()
  .split("\n");

const MIXES = `
..........KK
.........KnK
.....KKKKnK.
....K99999K.
....K9999K..
...KTT99K...
..KTTKKK....
.KRRK.......
KRrRK.......
KRRK........
.KK.........
`
  .trim()
  .split("\n");

const MIXED = `
RRjj.
RRRjj
.RRR.
`
  .trim()
  .split("\n");

const MIXED_FURTHER = `
.RRRR.
RRrRRR
RRRrRR
.RRRR.
`
  .trim()
  .split("\n");

const SHEET = `
KKKKKKKKKKKKKKKKK
KLLLLLLLLLLLLLLLK
KLLLLLLLLLLLLLLLK
KLLLLLLLLLLLLLLLK
KLLLLLLLLLLLKKKKK
KLLLLLLLLLKKK....
KLLLLLLLLLLLKKKKK
99LLLLLLLLLLLLLLK
99LLLLLLLLLLLLLLK
KLLLLLLLLLLLLLLLK
KllllllllllllllLK
KKKKKKKKKKKKKKKKK
`
  .trim()
  .split("\n");

const SCISSORS = `
KKK.........KKK..
KCCKK......KRRRK.
.KKCCKK....KR9RK.
...KKCCKKKKKRR999
.....KKCttKKK9999
...KKCCKKKKKRR999
.KKCCKK....KR9RK.
KCCKK......KRRRK.
KKK.........KKK..
`
  .trim()
  .split("\n");

const SCISSORS_SHUT = `
............KKK..
...........KRRRK.
.KKKKKKKKK.KR9RK.
KCCCCCCCTTKKRR999
KCTTTTTTttKKK9999
.KKKKKKKKKKKRR999
...........KR9RK.
...........KRRRK.
............KKK..
`
  .trim()
  .split("\n");

const LEAF = `
.....K.....
....KLK....
...KLLLK...
..KLLlLLK..
.KLLLlLLLK.
.KLLLlLLLK.
.KLlLlLlLK.
.KLLlllLLK.
..KLLlLLK..
...KKlKK...
....KlK....
...999K....
...9999....
`
  .trim()
  .split("\n");

const SCISSORS_DOWN = `
.KKK.KKK.
KRRRKRRRK
KR9RKR9RK
KRRRKRRRK
.KKRKRKK.
...KtK...
...KTK...
...KTK...
...KTK...
...KTK...
....K....
`
  .trim()
  .split("\n");

const PALETTE_HELD = `
...KKKKKKKK...
.KKnnnnnnnnKK.
KnRRnnnnnnjjnK
KnRRnnnnnnjjnK
KnnnnnnnnnnnnK
KnLLnnnnnnHHnK
99LLnnnnnnHHnK
99nnCCnnnnnnK.
.KKnnnnnnKKK..
...KKKKKK.....
`
  .trim()
  .split("\n");

export const PRODUCER: Look = {
  name: "impeccable-asset-producer",
  slots: { 1: "C", 2: "T", 3: "C", 4: "i", 5: "j", 6: "j", 7: "k", 8: "d", 9: "m", D: "T" },
  head: headOf("m", "d", "K"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-1, -4] },
    away: { grid: HAT_AWAY, at: [-2, -4] },
  },
  skirt: { grid: SKIRT, at: [2, 17] },
  carries: { grid: THING, at: [-10, -5] },
  work: [
    {
      name: "work1",
      grid: RUBS,
      facing: "toward",
      head: [9, 4],
      carries: [10, 20],
      hand: { item: "up", at: [20, 7] },
    },
    {
      name: "work2",
      grid: RUBS,
      facing: "toward",
      head: [9, 4],
      carries: [10, 20],
      hand: { item: "down", at: [21, 13] },
    },
  ],
  scenePoses: [
    { name: "mix1", grid: HOLDS, facing: "toward", head: [9, 4], hand: { item: "mixed", at: [3, 13] } },
    { name: "mix2", grid: HOLDS, facing: "toward", head: [9, 4], hand: { item: "mixedOn", at: [3, 13] } },
    { name: "cut1", grid: HOLDS, facing: "toward", head: [9, 4], hand: { item: "open", at: [4, 15] } },
    { name: "cut2", grid: HOLDS, facing: "toward", head: [9, 4], hand: { item: "shut", at: [4, 15] } },
    { name: "cut3", grid: LIFTS, facing: "toward", head: [9, 4], hand: { item: "cutOut", at: [6, 0] } },
  ],
  hand: {
    mixed: stack(20, 16, [
      { grid: PALETTE_HELD, at: [0, 5] },
      { grid: MIXED, at: [5, 8] },
      { grid: MIXES, at: [6, 0] },
    ]),
    mixedOn: stack(20, 16, [
      { grid: PALETTE_HELD, at: [0, 5] },
      { grid: MIXED_FURTHER, at: [4, 8] },
      { grid: MIXES, at: [3, 1] },
    ]),
    open: stack(24, 14, [
      { grid: SHEET, at: [0, 0] },
      { grid: SCISSORS, at: [6, 1] },
    ]),
    shut: stack(24, 14, [
      { grid: SHEET, at: [0, 0] },
      { grid: SCISSORS_SHUT, at: [6, 1] },
    ]),
    cutOut: stack(26, 32, [
      { grid: LEAF, at: [15, 1] },
      { grid: SCISSORS_DOWN, at: [0, 17] },
    ]),
    up: BRUSH_UP,
    down: BRUSH_DOWN,
  },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 340],
        ["work2", 340],
        ["work1", 340],
        ["work2", 340],
        ["stand", 1000],
      ],
    },
    {
      name: "mix",
      steps: [
        ["mix1", 380],
        ["mix2", 380],
        ["mix1", 380],
        ["mix2", 380],
      ],
    },
    {
      name: "cut",
      steps: [
        ["cut1", 350],
        ["cut2", 350],
        ["cut3", 900],
      ],
    },
  ],
};
