import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import type { Look } from "../types.js";
import { FAR_REACHES, HAND_AT_CHIN, HOLDS, HOLDS_AND_REACHES, bodyWith, moved } from "../working.js";

const HAT_TOWARD = `
........KKK......
......KKKRKK.....
...KKKrrrRRRKKK..
.KKRrrrrRRRRRRRK.
KRRrrrRRRRRRRRRRK
KRRRRRRRRRRRRRRRK
.KKRRRRRRRRRRRKK.
...KKKKKKKKKKK...
.................
.................
.................
.................
.................
......KKKKKKK....
.....KHHhHHhHHK..
.....KhHHhHHhHK..
......KKKKHHKK...
.........KhHK....
.........KHHK....
.........KhHK....
..........KK.....
`
  .trim()
  .split("\n");

const HAT_AWAY = `
......KKK........
.....KKRKKK......
..KKKrrrRRRKKK...
.KRrrrrRRRRRRRKK.
KRRrrRRRRRRRRRRRK
KRRRRRRRRRRRRRRRK
.KKRRRRRRRRRRRKK.
...KKKKKKKKKKK...
.................
.................
.................
.................
.................
.....KKKKKKKK....
....KHHhHHhHHK...
....KhHHhHHhHK...
.....KKKKKKKK....
`
  .trim()
  .split("\n");

const THING = `
.KKKKK....
KCCCCCK...
KCKKKTK...
KCKCKTK...
KKTTTKK...
KCKKKTTK..
KCCCCTTK..
.KCCCCTK..
.KCCCCTK..
.KCCCCTTK.
.KHHHHhhK.
..KCCCCTK.
..KCCCCT99
..KCCCCT99
...KCCCTTK
...KCCCCTK
...KCCCCTK
...KCCCCTK
....KKKKK.
`
  .trim()
  .split("\n");

const PLAN_HALF_OPEN = `
.KKK...KKK.
KCCTKKKCCTK
KCCTiiiCCTK
KCCTiCCCCTK
KCCTiCCCCTK
99CTiCCCC99
99CTiiiCC99
KCCTiCiCCTK
KCCTiCiCCTK
KCCTiiiCCTK
KCCTKKKCCTK
.KKK...KKK.
`
  .trim()
  .split("\n");

const PLAN_OPEN = `
.KKK.........KKK.
KCCTKKKKKKKKKCCTK
KCCTiiiiiiiiiCCTK
KCCTiCCCCCiiiCCTK
KCCTiCCCCCiiiCCTK
KCCTiCCCCCCCiCC99
KCCTiiiiCCCCiCC99
KCCTiCCiCCCCiCCTK
KCCTiCCiiiiiiCCTK
KCCTiiiiiiiiiCCTK
KCCTKKKKKKKKKCCTK
.KKK.........KKK.
`
  .trim()
  .split("\n");

const FINGER = `
.KKK
9999
99KK
KK..
`
  .trim()
  .split("\n");

const PLUM_CARD = `
KKKKKKK
KrrrrrK
KrrrrrK
KrrrrrK
KrrrrrK
KrrrrrK
KrrrrrK
KCCCCCK
KCttCCK
KCCCCCK
KKKKKKK
`
  .trim()
  .split("\n");

const LEAF_CARD = `
KKKKKKK
KLLLLLK
KLLLLLK
KLLLLLK
KLLLLLK
KLLLLLK
KLLLLLK
KCCCCCK
KCttCCK
KCCCCCK
KKKKKKK
`
  .trim()
  .split("\n");

const HOLDING_LEFT = `
999
999
`
  .trim()
  .split("\n");

const HOLDING_RIGHT = `
999
999
`
  .trim()
  .split("\n");

const beside = (gap: number, lift: number) =>
  stack(20, 14, [
    { grid: PLUM_CARD, at: [1, 3] },
    { grid: LEAF_CARD, at: [9 + gap, 3 - lift] },
    { grid: HOLDING_LEFT, at: [0, 11] },
    { grid: HOLDING_RIGHT, at: [14 + gap, 11 - lift] },
  ]);
const STEPS_BACK = moved(bodyWith(FAR_REACHES), -5);

export const DIRECTOR: Look = {
  name: "design-director",
  slots: { 1: "k", 2: "K", 3: "k", 4: "k", 5: "K", 6: "t", 7: "K", 8: "d", 9: "n", D: "K" },
  head: headOf("n", "m", "K"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-3, -4] },
    away: { grid: HAT_AWAY, at: [-2, -4] },
  },
  carries: { grid: THING, at: [-8, -12] },
  work: [
    {
      name: "work1",
      grid: HOLDS_AND_REACHES,
      facing: "toward",
      head: [9, 4],
      hand: { item: "open", at: [1, 15] },
      holds: { grid: FINGER, at: [27, 15] },
    },
    { name: "work2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "halfOpen", at: [8, 15] } },
  ],
  scenePoses: [
    { name: "match1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "side", at: [6, 12] } },
    { name: "match2", grid: HOLDS, facing: "toward", head: [10, 5], hand: { item: "nearer", at: [6, 12] } },
    {
      name: "appraise1",
      grid: STEPS_BACK,
      facing: "toward",
      head: [4, 4],
      hand: { item: "away", at: [18, 5] },
      holds: { grid: HAND_AT_CHIN, at: [4, 13] },
    },
    {
      name: "appraise2",
      grid: STEPS_BACK,
      facing: "toward",
      head: [3, 5],
      hand: { item: "away", at: [18, 5] },
      holds: { grid: HAND_AT_CHIN, at: [4, 13] },
    },
  ],
  hand: {
    side: beside(1, 0),
    nearer: beside(-2, 3),
    away: stack(14, 16, [
      { grid: PLUM_CARD, at: [0, 2] },
      { grid: LEAF_CARD, at: [6, 0] },
      { grid: ["KKKK", "999K", "9999", "KKKK"], at: [4, 10] },
    ]),
    open: PLAN_OPEN,
    halfOpen: PLAN_HALF_OPEN,
  },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 1000],
        ["stand", 1200],
        ["work2", 450],
      ],
    },
    {
      name: "match",
      steps: [
        ["match1", 900],
        ["match2", 800],
      ],
    },
    {
      name: "appraise",
      steps: [
        ["appraise1", 1000],
        ["appraise2", 700],
      ],
    },
  ],
};
