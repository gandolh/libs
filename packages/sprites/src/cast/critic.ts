import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import { BENDS_CLOSER } from "../looking.js";
import type { Look } from "../types.js";
import { HOLDS, PENCIL_AT_WORK } from "../working.js";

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

const PHOTO = `
KKKKKKKK
KCCCCCCK
KCkkkkCK
KCkkTkCK
KCiiTkCK
KCiiiiCK
KCCCCCCK
KCCCCCCK
KKKKKKKK
`
  .trim()
  .split("\n");

const OTHER_PHOTO = `
KKKKKKKK
KCCCCCCK
KCkkkkCK
KCkTkkCK
KCkTiiCK
KCiiiiCK
KCCCCCCK
KCCCCCCK
KKKKKKKK
`
  .trim()
  .split("\n");

const NOTEBOOK = `
.KtKtKtK.
KRRRRRRRK
KCCCCCCCK
KCttttCCK
KCCCCCCCK
KCttCCCCK
99CCCCCCK
99CCCCCCK
KCCCCCCCK
.KKKKKKK.
`
  .trim()
  .split("\n");

const WRITTEN = `
tttt
`
  .trim()
  .split("\n");

const photosAt = (lift: number) =>
  stack(20, 13, [
    { grid: PHOTO, at: [1, 3 - lift] },
    { grid: OTHER_PHOTO, at: [9, 1 + lift] },
    { grid: ["99", "99"], at: [0, 9 - lift] },
    { grid: ["99", "99"], at: [16, 7 + lift] },
  ]);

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
  scenePoses: [
    { name: "photos1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "photos", at: [6, 13] } },
    { name: "photos2", grid: HOLDS, facing: "toward", head: [10, 5], hand: { item: "photosOn", at: [6, 13] } },
    { name: "note1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "noted", at: [9, 12] } },
    { name: "note2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "notedOn", at: [9, 12] } },
  ],
  hand: {
    photos: photosAt(0),
    photosOn: photosAt(2),
    noted: stack(15, 14, [
      { grid: NOTEBOOK, at: [0, 3] },
      { grid: PENCIL_AT_WORK, at: [4, 1] },
    ]),
    notedOn: stack(15, 14, [
      { grid: NOTEBOOK, at: [0, 3] },
      { grid: WRITTEN, at: [2, 8] },
      { grid: PENCIL_AT_WORK, at: [6, 2] },
    ]),
    eye: EYE_IN_GLASS,
    glass: GLASS,
  },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 900],
        ["work2", 800],
        ["stand", 1000],
      ],
    },
    {
      name: "photos",
      steps: [
        ["photos1", 900],
        ["photos2", 800],
      ],
    },
    {
      name: "note",
      steps: [
        ["note1", 240],
        ["note2", 240],
        ["note1", 240],
        ["note2", 240],
        ["note1", 500],
      ],
    },
  ],
};
