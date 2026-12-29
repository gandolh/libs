import { headOf } from "../heads.js";
import type { Look } from "../types.js";
import { RUBS } from "../working.js";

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
  hand: { up: BRUSH_UP, down: BRUSH_DOWN },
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
  ],
};
