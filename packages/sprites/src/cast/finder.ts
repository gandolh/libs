import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import type { Look } from "../types.js";
import { NEAR_HANGS, NEAR_HOLDS, bodyWith, moved } from "../working.js";

const HAT_TOWARD = `
.....KKKKKKK......
...KKkKKKkKKKK....
..KkKKKKKKKKKKKK..
..KKKKKKKKKKKTTTK.
..KrRrRrRrRrKTYYYK
..KRRRRRRRRRKTYYYK
..KKKKKK.....KTTTK
..............KKK.
KKK...............
KHHK..........KKK.
KHHhK........KHHK.
.KHHhK......KHhK..
.KHHHhKKKKKKHhhK..
..KHHHhhhhhhhhK...
...KKKKKKKKKKK....
`
  .trim()
  .split("\n");

const HAT_AWAY = `
.....KKKKKKK......
...KKkKKKkKKKK....
..KkKKKKKKKKKKK...
..KKKKKKKKKKKKK...
..KrRrRrRrRrRrK...
..KRRRRRRRRRRRK...
..KKKKKKKKKKKKK...
..................
.KKKKKKKKKKKKKKK..
KHHHHhHHHHHhhhhK..
KHHHHhHHHHHhhhhK..
.KHHHhHHHHHhhhK...
..KHHhhhhhhhhK....
...KKKKKKKKKK.....
`
  .trim()
  .split("\n");

const THING = `
......KKK..
.....KtTK..
....KtTt99.
...KtTt999.
.KKTTtK99..
KTTTtK.....
KYTTTK.....
KYYTTK.....
YYYYK......
YYYK.......
`
  .trim()
  .split("\n");

const SKIRT = `
..K11111311K
..K11113112K
.K1111K3112K
.K1111K1112K
.KKKKKKKKKKK
`
  .trim()
  .split("\n");

const TORCH_LEVEL = `
............KKK......
.44KKKKKKKKKTTK..YYY.
44440AAA9999KTTYYYYYY
45550BBB9999ttTYYYYYY
.KKKKKKKKKKKTTKYYYYYY
............KKK..YYYY
`
  .trim()
  .split("\n");

const TORCH_LOW = `
.44KKKKK.............
44440AAAKKK..........
45550BBB999KKKK......
.KKKKKKK999TTTTK.....
........KKKtTTTTKYY..
.............KTTKYYYY
..............KKYYYYY
...............KYYYYY
.................YYYY
..................YY.
`
  .trim()
  .split("\n");

const BALL_OF_STRING = `
..KKKKK..
.KCCTTCK.
KCCTTCCTK
KCTTCCTTK
KTTCCTTCK
KTCCTTCCK
.K9999CK.
..KKKKK..
`
  .trim()
  .split("\n");

const REACHES_ALONG = `
44KKKKKKKK....
4440AAAA999K..
455BBBB99999..
2KKKKKKK999K..
........KKK...
`
  .trim()
  .split("\n");

const REACHES_NEAR = `
44KKKK...
4440999K.
45599999.
2KKK999K.
...KKK...
`
  .trim()
  .split("\n");

const STRING = `
CC........
.CC.......
..CC......
...CC.....
...CC.....
....CC....
....CC....
.....CC...
......CCC.
.......CCC
`
  .trim()
  .split("\n");

const SLACK = `
CC...........
.CC..........
..CC.........
...CCC.......
.....CCC.....
.......CC....
........CC...
.........CC..
..........CCC
...........CC
`
  .trim()
  .split("\n");

const FLAG = `
.K..........
KnKKKK...KKK
KnKrrrKKKrrK
KnKrrrrrrrK.
KnKrRrrrrK..
KnKrrRRrrrK.
KnKKrrRRRRRK
KnK.KKKKKKKK
KnK.........
KnK.........
KnK.........
KnK.........
KnK.........
KnK.........
KnK.........
KnK.........
KnK.........
KnK.........
KnK.........
KnK.........
.K..........
`
  .trim()
  .split("\n");

const ON_THE_STICK = `
44KKKKK.....
4440AAAKKKK.
455BBBBB999K
2KKKKKKK999K
.......KKKK.
`
  .trim()
  .split("\n");

const ON_THE_STICK_HIGHER = `
.......KKKK.
..KKKKKK999K
44440AAA999K
4455BBBBKKK.
45KKKKKK....
2K..........
`
  .trim()
  .split("\n");

const SEARCHES = moved(bodyWith(NEAR_HANGS), -5);
const FOLLOWS = moved(bodyWith(NEAR_HOLDS), -5);
const PLANTS = moved(bodyWith(NEAR_HANGS), -5);

export const FINDER: Look = {
  name: "code-finder",
  slots: { 1: "h", 2: "n", 3: "n", 4: "h", 5: "n", 6: "k", 7: "K", 8: "d", 9: "m", D: "d" },
  head: headOf("m", "d", "K"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-2, -1] },
    away: { grid: HAT_AWAY, at: [-2, -1] },
  },
  skirt: { grid: SKIRT, at: [1, 18] },
  carries: { grid: THING, at: [-9, -2] },
  work: [
    { name: "work1", grid: SEARCHES, facing: "toward", head: [4, 4], hand: { item: "level", at: [11, 13] } },
    { name: "work2", grid: SEARCHES, facing: "toward", head: [5, 5], hand: { item: "low", at: [11, 14] } },
  ],
  scenePoses: [
    { name: "trace1", grid: FOLLOWS, facing: "toward", head: [4, 5], hand: { item: "followed", at: [3, 10] } },
    { name: "trace2", grid: FOLLOWS, facing: "toward", head: [5, 4], hand: { item: "drawnIn", at: [3, 10] } },
    { name: "flag1", grid: PLANTS, facing: "toward", head: [5, 5], hand: { item: "planted", at: [14, 7] } },
    { name: "flag2", grid: PLANTS, facing: "toward", head: [4, 4], hand: { item: "raised", at: [14, 4] } },
  ],
  hand: {
    followed: stack(29, 19, [
      { grid: STRING, at: [19, 8] },
      { grid: BALL_OF_STRING, at: [1, 5] },
      { grid: REACHES_ALONG, at: [11, 5] },
    ]),
    drawnIn: stack(29, 19, [
      { grid: SLACK, at: [16, 8] },
      { grid: BALL_OF_STRING, at: [1, 5] },
      { grid: REACHES_NEAR, at: [11, 5] },
    ]),
    planted: stack(18, 23, [
      { grid: FLAG, at: [6, 1] },
      { grid: ON_THE_STICK, at: [0, 9] },
    ]),
    raised: stack(18, 23, [
      { grid: FLAG, at: [6, 1] },
      { grid: ON_THE_STICK_HIGHER, at: [0, 9] },
    ]),
    level: TORCH_LEVEL,
    low: TORCH_LOW,
  },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 550],
        ["work2", 550],
        ["work1", 550],
        ["stand", 1000],
      ],
    },
    {
      name: "trace",
      steps: [
        ["trace1", 400],
        ["trace2", 400],
        ["trace1", 400],
        ["trace2", 400],
      ],
    },
    {
      name: "flag",
      steps: [
        ["flag1", 500],
        ["flag2", 350],
        ["flag1", 700],
      ],
    },
  ],
};
