import { headOf } from "../heads.js";
import { HAND_ON_CHIN } from "../looking.js";
import type { Look } from "../types.js";
import { LIFTS } from "../working.js";

const HAT_TOWARD = `
...KKKKKKKKK...
..KCCTCCTCCTK..
.KCTCCTCCTCCCK.
.KCCTCCTCCTCCK.
.KTCCTKKKKKCTK.
.KCCTK.....KCK.
.KCTCK.....KTK.
.KCCTK......K..
.KTCCK.........
.KCCTK.........
.KCTCK.........
.KCCTKKKKKK....
..KKKKCCKCCK...
.....KCCKCCK...
......KKKKK....
`
  .trim()
  .split("\n");

const HAT_AWAY = `
...KKKKKKKKK...
..KTCCTCCTCCK..
.KCCTCCTCCTCTK.
.KCTCCTCCTCCCK.
.KCCTCCTCCTCTK.
.KTCCTCCTCCTCK.
.KCCTCCTCCTCCK.
.KCTCCTCCTCCTK.
.KCCTCCTCCTCCK.
.KTCCTCCTCCTCK.
.KCCTCCTCCTCCK.
.KTCCTCCTCCTCK.
..KKKKKKKKKKK..
`
  .trim()
  .split("\n");

const THING = `
.KKKKKKKK....
KCCCCCCCCK...
KCCCCCCCCK...
KCCCCCCCCK...
KCCCCCCCCK...
KCCCCCCCCK...
KTCCCCCCTK...
KTTTTTTTTK...
.KKKKKKKK....
....KnmK.....
.....KnmK....
......KnmK...
.......KnmK..
........Kn99.
.........K99.
`
  .trim()
  .split("\n");

const CARD_UP = `
.KKKKKKKKKK
KCCCCCCCCCK
KCCCCCCCCCK
KCCCCCCCCCK
KCCCCCCCCCK
KCCCCCCCCCK
KCCCCCCCCCK
KTCCCCCCCTK
KTTTTTTTTTK
.KKKKKKKKK.
....KnmK...
....KnmK...
....99mK...
....999K...
....KKK....
`
  .trim()
  .split("\n");

const SKIRT = `
..KK6666666K.
..K666666667K
..K666666667K
.K6666666677K
.K6666666677K
.K6666666677K
.KKKKKKKKKKKK
`
  .trim()
  .split("\n");

export const JUDGE: Look = {
  name: "design-judge",
  slots: { 1: "k", 2: "K", 3: "K", 4: "k", 5: "K", 6: "k", 7: "K", 8: "K", 9: "b", D: "k" },
  head: headOf("b", "n", "T"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-1, -1] },
    away: { grid: HAT_AWAY, at: [-1, -1] },
  },
  skirt: { grid: SKIRT, at: [1, 18] },
  carries: { grid: THING, at: [-10, -14] },
  work: [
    { name: "work1", grid: LIFTS, facing: "toward", head: [9, 4], hand: { item: "up", at: [20, 0] } },
    { name: "work2", grid: HAND_ON_CHIN, facing: "toward", head: [9, 4], carries: [10, 20] },
  ],
  hand: { up: CARD_UP },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 1100],
        ["stand", 1100],
        ["work2", 700],
      ],
    },
  ],
};
