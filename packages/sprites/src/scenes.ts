import type { Pose, Repertoire } from "./types.js";
import { HAND_AT_CHIN, NEAR_HANGS, bodyWith } from "./working.js";

const HAND_UP = `
......K9K9K.
.....K9K9K9K
.....K99999K
.....K99999K
......K999K.
......KAABK.
......KAABK.
......KAABK.
.....K000K..
.....K445K..
.....K445K..
....K4445K..
....K4445K..
...K4445K...
..K4445K....
.44445K.....
.4445K......
.455K.......
.KKK........
`
  .trim()
  .split("\n");

const HAND_UP_TURNED = `
........K9K9
.......K9K9K
.......K9999
......K9999K
.......K99K.
......KAABK.
......KAABK.
......KAABK.
.....K000K..
.....K445K..
.....K445K..
....K4445K..
....K4445K..
...K4445K...
..K4445K....
.44445K.....
.4445K......
.455K.......
.KKK........
`
  .trim()
  .split("\n");

const ARMS_UP = `
.KKK....................KKK.
K999K..................K999K
K999K..................K999K
.KABK..................KBAK.
.KAABK................KBAAK.
..KABK................KBAK..
..KAABK..............KBAAK..
...KABK..............KBAK...
...K00K..............K00K...
...K444K............K445K...
....K444K..........K445K....
....K444K..........K445K....
.....K444K........K445K.....
.....K4444K......K4445K.....
......K4444......4445K......
.......K444......445K.......
........K44......44K........
.........KK......KK.........
`
  .trim()
  .split("\n");

const ARMS_HALF_UP = `
.KKK......................KKK.
K999K....................K999K
K999K....................K999K
.KABK....................KBAK.
.KAABK..................KBAAK.
..KABK..................KBAK..
..K000K................K000K..
...K444K..............K445K...
...K4444K............K4445K...
....K4444K..........K4445K....
.....K44444........44445K.....
......KK444........445KK......
........KKK........KKK........
`
  .trim()
  .split("\n");

const ARMLESS = bodyWith();
const ONE_ARM = bodyWith(NEAR_HANGS);

export const SCENE_POSES: readonly Pose[] = [
  { name: "think1", grid: ARMLESS, facing: "toward", head: [9, 4], holds: { grid: HAND_AT_CHIN, at: [9, 13] } },
  { name: "think2", grid: ARMLESS, facing: "up", head: [8, 4], holds: { grid: HAND_AT_CHIN, at: [9, 13] } },
  { name: "ask1", grid: ONE_ARM, facing: "toward", head: [9, 4], holds: { grid: HAND_UP, at: [18, 0] } },
  { name: "ask2", grid: ONE_ARM, facing: "toward", head: [9, 4], holds: { grid: HAND_UP_TURNED, at: [18, 0] } },
  { name: "cheer1", grid: ARMLESS, facing: "toward", head: [9, 4], holds: { grid: ARMS_UP, at: [2, 0] } },
  { name: "cheer2", grid: ARMLESS, facing: "toward", head: [9, 5], holds: { grid: ARMS_HALF_UP, at: [1, 5] } },
];

export const SHARED_SCENES: Repertoire = [
  {
    name: "think",
    steps: [
      ["think1", 900],
      ["think2", 900],
    ],
  },
  {
    name: "ask",
    steps: [
      ["ask1", 1000],
      ["ask2", 250],
      ["ask1", 250],
      ["ask2", 250],
    ],
  },
  {
    name: "cheer",
    steps: [
      ["cheer1", 260],
      ["cheer2", 180],
      ["cheer1", 260],
      ["cheer2", 180],
    ],
  },
];
