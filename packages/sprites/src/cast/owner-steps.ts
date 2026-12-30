import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import type { Look } from "../types.js";
import { FAR_LIFTS, HOLDS, NEAR_HANGS, bodyWith, moved } from "../working.js";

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

const ONE_FINGER = `
KKK.....
K9K.....
K9K.....
K9KKKK..
K99K9K9K
K999999K
K999999K
.K9999K.
`
  .trim()
  .split("\n");

const TWO_FINGERS = `
KKKKK...
K9K9K...
K9K9K...
K9K9KKK.
K9999K9K
K999999K
K999999K
.K9999K.
`
  .trim()
  .split("\n");

const THREE_FINGERS = `
KKKKKKK.
K9K9K9K.
K9K9K9K.
K9K9K9KK
K999999K
K999999K
K999999K
.K9999K.
`
  .trim()
  .split("\n");

const ROLL = `
.KKKKKKKKKKKK.
KCCCCCCCCKTTTK
9CCCCCCCCKTKT9
9CCCCCCCCKTTT9
KTTTTTTTTTKKKK
.KKKKKKKKKKKK.
`
  .trim()
  .split("\n");

const LONG_TAIL = `
KttttCCCCK..
KCCCCCCCCK..
KtttttttCK..
KCCCCCCCCK..
KtttCCCCCK..
KCCCCCCCCKK.
KttttttCCCCK
KKCCCCCCCCCK
.KKKKKKKKKK.
`
  .trim()
  .split("\n");

const SHORT_TAIL = `
KtttttttCK
KCCCCCCCCK
KtttCCCCCK
KCCCCCCCCK
KKKKKKKKKK
`
  .trim()
  .split("\n");

const LAST_OF_IT = `
KtttCCCCCK
KKKKKKKKKK
`
  .trim()
  .split("\n");

const COUNTS = moved(bodyWith(NEAR_HANGS, FAR_LIFTS), -2);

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
  scenePoses: [
    {
      name: "count1",
      grid: COUNTS,
      facing: "toward",
      head: [7, 4],
      carries: [8, 20],
      hand: { item: "one", at: [21, 5] },
    },
    {
      name: "count2",
      grid: COUNTS,
      facing: "toward",
      head: [7, 4],
      carries: [8, 20],
      hand: { item: "two", at: [21, 5] },
    },
    {
      name: "count3",
      grid: COUNTS,
      facing: "toward",
      head: [7, 4],
      carries: [8, 20],
      hand: { item: "three", at: [21, 5] },
    },
    { name: "roll1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "long", at: [7, 14] } },
    { name: "roll2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "short", at: [7, 14] } },
    { name: "roll3", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "rolled", at: [7, 14] } },
  ],
  hand: {
    one: ONE_FINGER,
    two: TWO_FINGERS,
    three: THREE_FINGERS,
    long: stack(14, 14, [
      { grid: LONG_TAIL, at: [1, 5] },
      { grid: ROLL, at: [0, 0] },
    ]),
    short: stack(14, 14, [
      { grid: SHORT_TAIL, at: [1, 5] },
      { grid: ROLL, at: [0, 0] },
    ]),
    rolled: stack(14, 14, [
      { grid: LAST_OF_IT, at: [1, 5] },
      { grid: ROLL, at: [0, 0] },
    ]),
    list: LIST_HIGH,
    pulled: LIST_LOW,
  },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 950],
        ["work2", 950],
        ["stand", 900],
      ],
    },
    {
      name: "count",
      steps: [
        ["count1", 550],
        ["count2", 550],
        ["count3", 700],
      ],
    },
    {
      name: "roll",
      steps: [
        ["roll1", 450],
        ["roll2", 450],
        ["roll3", 700],
      ],
    },
  ],
};
