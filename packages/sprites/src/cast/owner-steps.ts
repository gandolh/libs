import { headOf } from "../heads.js";
import type { Look } from "../types.js";
import { HOLDS } from "../working.js";

const HAT_TOWARD = `
....KKKKKKKK....
..KKjjjjjjjjKK..
.KjjjjjjHHjjjjK.
.KjjjjjHHHHjjjK.
.KkjjjjHHHHjjkK.
..KkkkkkHHkkkK..
..KkkkkkkkkkkKK.
..KKKKKKKKKKKKKK
......KKKKKKKKKK
`
  .trim()
  .split("\n");

const HAT_AWAY = `
....KKKKKKKK....
..KKjjjjjjjjKK..
.KjjjjjjjjjjjjK.
.KjjjjjjjjjjjjK.
.KkjjjjjjjjjjkK.
..KkkkkkkkkkkK..
..KkkkkkkkkkkKK.
..KKKKKKKKKKKKKK
`
  .trim()
  .split("\n");

const THING = `
..KKKKKK.
..KCCCCCK
..KCtttCK
..KCCCC99
..KCttC99
..KCCCCCK
..KCtttCK
..KCCCCCK
..KCttCCK
..KCCCCCK
.KKCtttCK
KCCCCCCK.
KKKKKKK..
`
  .trim()
  .split("\n");

const LIST_HIGH = `
.....KKKKKKKKKK..
....KCCCCCCCCCK..
....KCttttCCCCK..
....KCCCCCCCCCK..
....99tttttttC99.
....99CCCCCCCC99.
....KCtttCCCCCK..
....KCCCCCCCCCK..
....KCttttttCCK..
....KCCCCCCCCCK..
....KCttttCCCCK..
....KCCCCCCCCCK..
.KKKKCtttttttCK..
KCCTKCCCCCCCCCK..
KCKCCCCCCCCCCKK..
KKKKKKKKKKKKKK...
`
  .trim()
  .split("\n");

const LIST_LOW = `
.....KKKKKKKKKK..
....KCCCCCCCCCK..
....KCtttttttCK..
....KCCCCCCCCCK..
....99tttCCCCC99.
....99CCCCCCCC99.
....KCttttttCCK..
....KCCCCCCCCCK..
....KCttttCCCCK..
....KCCCCCCCCCK..
....KCtttttttCK..
....KCCCCCCCCCK..
.KKKKCtttCCCCCK..
KCCTKCCCCCCCCCK..
KCKCCCCCCCCCCKK..
KKKKKKKKKKKKKK...
`
  .trim()
  .split("\n");

export const OWNER_STEPS: Look = {
  name: "owner-steps",
  slots: { 1: "j", 2: "k", 3: "H", 4: "j", 5: "k", 6: "k", 7: "K", 8: "K", 9: "n", D: "k" },
  head: headOf("n", "m", "K"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-1, -4] },
    away: { grid: HAT_AWAY, at: [-1, -4] },
  },
  carries: { grid: THING, at: [-7, -3] },
  work: [
    { name: "work1", grid: HOLDS, facing: "toward", head: [9, 4], hand: { item: "list", at: [5, 14] } },
    { name: "work2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "pulled", at: [5, 14] } },
  ],
  hand: { list: LIST_HIGH, pulled: LIST_LOW },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 950],
        ["work2", 950],
        ["stand", 900],
      ],
    },
  ],
};
