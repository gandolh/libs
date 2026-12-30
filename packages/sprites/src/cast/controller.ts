import { HAMMERING } from "../body.js";
import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import type { Look } from "../types.js";
import { FAR_LIFTS, FAR_REACHES, LIFTS, bodyWith } from "../working.js";

const HAT_TOWARD = `
.....KKKKK.....
...KKTTTTTKK...
..KTTKKKKKTTK..
..KTKkkKKKKTK..
.KTKkKKKKKKKTK.
.KTKKKKKKKKKTK.
KKKKKK......KKK
KiiijK.........
KijjjK.........
KijjjK.........
KKjjKK.........
..KTTK.........
...KKTTTKK.....
.....KKKtK.....
`
  .trim()
  .split("\n");

const HAT_AWAY = `
.....KKKKK.....
...KKTTTTTKK...
..KTTKKKKKTTK..
..KTKKKKKKKTK..
.KTKKKKKKKKKTK.
.KTKKKKKKKKKTK.
...KKKKKKKKKKK.
........KiiijK.
........KijjjK.
........KijjjK.
........KKjjKK.
.........KKKK..
`
  .trim()
  .split("\n");

const THING = `
KK.........
KCK........
.KCK.......
..KCK......
...KCK.....
....KCK....
.....KCK...
......KCKK.
.......KHh9
.......KhH9
........KK.
`
  .trim()
  .split("\n");

const BATON_UP = `
............KK
............KC
...........KCK
...........KCK
..........KCK.
.........KCK..
........KKCK..
.......KHhK...
.......KhHK...
`
  .trim()
  .split("\n");

const BATON_DOWN = `
..........
..........
.........K
.......KKC
.....KKCCK
..KKKCCKK.
..KHhKK...
..KhHK....
`
  .trim()
  .split("\n");

const HAND_AT_EAR = `
...KKKK..
..K9999K.
..K999KK.
..K999K..
.KAABK...
.KAABK...
.K000K...
K4445K44.
K444444K.
.K4555K..
..KKKK...
`
  .trim()
  .split("\n");

const VOICE = `
..C
CC.
...
CCC
...
CC.
..C
`
  .trim()
  .split("\n");

const POCKET_WATCH = `
...tt....
..t..t...
..KttK...
..KTTTK..
.KTCCCTK.
KTCCKCCTK
KTCCKCCTK
KTCCCKCTK
.KTCCCTK.
..KTTTK..
...KKK...
`
  .trim()
  .split("\n");

const WATCH_HAND = `
9KKK
9999
.999
`
  .trim()
  .split("\n");

const CHAIN = `
.....tt
......t
......t
.....tt
t...tt.
ttttt..
`
  .trim()
  .split("\n");

const TALKS = bodyWith(FAR_REACHES);
const TALKS_ON = bodyWith(FAR_LIFTS);

export const CONTROLLER: Look = {
  name: "controller",
  slots: { 1: "C", 2: "T", 3: "j", 4: "C", 5: "T", 6: "k", 7: "K", 8: "d", 9: "b", A: "b", B: "n", D: "d" },
  head: headOf("b", "n", "K"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-1, -2] },
    away: { grid: HAT_AWAY, at: [-1, -2] },
  },
  carries: { grid: THING, at: [-9, -9] },
  work: HAMMERING,
  scenePoses: [
    {
      name: "talk1",
      grid: TALKS,
      facing: "toward",
      head: [9, 4],
      hand: { item: "speaking", at: [0, 0] },
      holds: { grid: HAND_AT_EAR, at: [5, 9] },
    },
    { name: "talk2", grid: TALKS_ON, facing: "toward", head: [9, 4], holds: { grid: HAND_AT_EAR, at: [5, 9] } },
    { name: "watch1", grid: LIFTS, facing: "toward", head: [10, 5], hand: { item: "watch", at: [18, 3] } },
    { name: "watch2", grid: LIFTS, facing: "up", head: [8, 4], hand: { item: "watch", at: [18, 3] } },
  ],
  hand: {
    speaking: stack(32, 32, [
      { grid: ["RR"], at: [17, 13] },
      { grid: VOICE, at: [23, 8] },
    ]),
    watch: stack(14, 20, [
      { grid: CHAIN, at: [3, 12] },
      { grid: POCKET_WATCH, at: [4, 0] },
      { grid: WATCH_HAND, at: [6, 9] },
    ]),
    raised: BATON_UP,
    struck: BATON_DOWN,
  },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 420],
        ["work2", 420],
        ["work1", 420],
        ["work2", 420],
        ["work1", 420],
        ["stand", 900],
      ],
    },
    {
      name: "talk",
      steps: [
        ["talk1", 420],
        ["talk2", 380],
        ["talk1", 420],
        ["talk2", 380],
      ],
    },
    {
      name: "watch",
      steps: [
        ["watch1", 1100],
        ["watch2", 600],
      ],
    },
  ],
};
