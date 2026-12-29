import { headOf } from "../heads.js";
import type { Look } from "../types.js";
import { HOLDS, HOLDS_AND_REACHES } from "../working.js";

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
  hand: { open: PLAN_OPEN, halfOpen: PLAN_HALF_OPEN },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 1000],
        ["stand", 1200],
        ["work2", 450],
      ],
    },
  ],
};
