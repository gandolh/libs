import { headOf } from "../heads.js";
import { BENDS_CLOSER } from "../looking.js";
import type { Look } from "../types.js";

const HAT_TOWARD = `
.............
.............
.............
.............
.KtK.KKK.KKK.
KttKKCCCKCCCK
KtTKKCKCKCKCK
KttK.KCCKKCCK
.KtK..KK..KK.
..K..........
.............
...KmmmmmmK..
`
  .trim()
  .split("\n");

const HAT_AWAY = `
.............
.............
.............
.............
.KKaaaaaaaKK.
.KtttttttttK.
.KttTTttttttK
.KtttttttttK.
..KttttttKK..
.............
.............
...KmmmmmmK..
`
  .trim()
  .split("\n");

const HAT_ASLEEP = `
.............
.............
.............
.............
.KtK.KKK.KKK.
KttKKCCCKCCCK
KtTKKCCCKCCCK
KttK.KKKKKKKK
.KtK..KK..KK.
..K..........
.............
...KmmmmmmK..
`
  .trim()
  .split("\n");

const HAT_UP = `
.............
.............
.............
.............
.KtK.KKK.KKK.
KttKKCKCKCKCK
KtTKKCCCKCCCK
KttK.KCCKKCCK
.KtK..KK..KK.
..K..........
.............
...KmmmmmmK..
`
  .trim()
  .split("\n");

const THING = `
..KKKKK.....
.KTTTTTK....
KTPPPPPTK...
KTPCCPPTK...
KTPCPPQTK...
KTPPPPQTK...
KTPPPQQTK...
.KTTTTTKK...
..KKKKKmmK..
.......Kmm9.
........K999
`
  .trim()
  .split("\n");

const GLASS = `
.....KKKKK..
....KTTTTTK.
...KTPPPPPTK
...KTPPPCCTK
...KTPPPPCTK
...KTQPPPPTK
...KTQQPPPTK
....KTTTTTK.
...KmmKKKK..
44KmmK......
4999K.......
5999K.......
KKK.........
`
  .trim()
  .split("\n");

const EYE_IN_GLASS = `
.....KKKKK..
....KTTTTTK.
...KTaaaaaTK
...KTaCCCaTK
...KTCCKKCTK
...KTCCKKCTK
...KTaCCCaTK
....KTTTTTK.
...KmmKKKK..
44KmmK......
4999K.......
5999K.......
KKK.........
`
  .trim()
  .split("\n");

export const CRITIC: Look = {
  name: "design-critic",
  slots: { 1: "d", 2: "d", 3: "d", 4: "d", 5: "d", 6: "t", 7: "K", 8: "K", 9: "a", D: "K", B: "d" },
  head: headOf("a", "b", "a"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [0, 0] },
    away: { grid: HAT_AWAY, at: [0, 0] },
    down: { grid: HAT_ASLEEP, at: [0, 0] },
    up: { grid: HAT_UP, at: [0, 0] },
  },
  carries: { grid: THING, at: [-9, -9] },
  work: [
    { name: "work1", grid: BENDS_CLOSER, facing: "toward", head: [11, 5], hand: { item: "eye", at: [16, 6] } },
    { name: "work2", grid: BENDS_CLOSER, facing: "toward", head: [11, 5], hand: { item: "glass", at: [20, 7] } },
  ],
  hand: { eye: EYE_IN_GLASS, glass: GLASS },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 900],
        ["work2", 800],
        ["stand", 1000],
      ],
    },
  ],
};
