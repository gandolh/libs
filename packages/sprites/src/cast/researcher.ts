import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import type { Grid, Look, Placement } from "../types.js";
import { HAND_AT_CHIN, HOLDS, NEAR_HANGS, bodyWith } from "../working.js";

const HAT_TOWARD = `
.........KKK.KKK.
.....KKKKTCTKTCTK
....KmmdKTTTKTTTK
.KK.KKKKKKKKKKKKK
KmmKKdmmddddddddK
KmdrrddddddddddKK
KmdrrddddKdKKdK..
KmdKKddK.........
KmddKKKK.........
.KmdK............
.KmdK............
..KKK............
`
  .trim()
  .split("\n");

const HAT_AWAY = `
..........KK.KKK.
.......KKKTCKTCK.
......KddKKKKKKK.
.....KdddddddddK.
.....KdmmddddddK.
.....KdmdddddddK.
.....KdddrrddddK.
.....KddKmmKdddK.
.....KddKmdKdd...
......KKKmdKd....
.......KKmdKK....
........KmdK.....
........KmdK.....
.........KK......
`
  .trim()
  .split("\n");

const THING = `
.KK.
KjjK
KjjK
KjjK
KKKK
KCTK
KCTK
KCTK
KCTK
KjjK
.KK.
`
  .trim()
  .split("\n");

const NOTES = `
KKKKKKKKK
KjjjjjjjK
KCCCCCCCK
KCiiiiCCK
KCCCCCCCK
KCiiCCCCK
KCCCCCCCK
99CCCCCCK
99CCCCCCK
KKKKKKKKK
`
  .trim()
  .split("\n");

const NOTES_LONGER = `
KKKKKKKKK
KjjjjjjjK
KCCCCCCCK
KCiiiiCCK
KCCCCCCCK
KCiiiiiCK
KCCCCCCCK
99CCCCCCK
99CCCCCCK
KKKKKKKKK
`
  .trim()
  .split("\n");

const MARKER_AT_WORK = `
.......KKK
......KjjK
.....KCTjK
....KCTKK.
...KCTK...
.K99TK....
.K9999K...
KK9999K...
j.KKKK....
`
  .trim()
  .split("\n");

const WHITEBOARD = `
KK..................
KTKK................
KTTTKK..............
KTCjTTKK............
KTCjjjTTKK..........
KTCjiijCTTKK........
KTCjiijCCCTTKK......
KTCjiijKCCKCTTKK....
KTCCjjjCKKKKCRTTKK..
KTCCCCjCCCKKKRRRTTKK
KTCCCCCCCCKKKRrrRCTK
KTCCCCCCCCKKCRrrRCTK
KTCCCCCCCCCCCRrrRCTK
KtTTCCCCCCCCCCRRRCTK
KKttTTCCCCCCClCKRCTK
..KKttTTCCCCClllCCTK
..KtKKttTTCCClLLllTK
..KtK.KKttTTCCllLlTK
..KtK...KKttTTCCllTK
..KtK.....KKttTTCCTK
..KtK.......KKttTTTK
..KtK.........KKttTK
.KKKKK..........KKtK
.KtttK..........KtKK
.KKKKK..........KtK.
................KtK.
................KtK.
................KtK.
................KtK.
...............KKKKK
...............KtttK
...............KKKKK
`
  .trim()
  .split("\n");

const LINE_BEGUN = `
C..
CC.
CCC
CCC
CC.
`
  .trim()
  .split("\n");

const BOX_RUBBED = `
C..C....
.CCCC.C.
...CCCCC
...CCCCC
...CC.TC
......CC
.......T
`
  .trim()
  .split("\n");

const BOX_GONE = `
C..C......
.CCCC.C...
...CCCCCC.
...CCCCTC.
...CC.TCTC
......CCCC
.......T..
`
  .trim()
  .split("\n");

const DRAWS = `
.............K...
............KjK..
...........KjCK..
..........KCTK...
........KK9TK....
.......K9999K....
.....KKA999K.....
....KAAABKK......
.444K00BK........
444440BKK........
124455K..........
.2KKKK...........
`
  .trim()
  .split("\n");

const DRAWS_FURTHER = `
...............K.
..............KjK
.............KjCK
............KCTK.
..........KK9TK..
.........K9999K..
.......KKA999K...
.....KKAAABKK....
.444K00AABK......
4444400BKK.......
124455KK.........
.2KKKK...........
`
  .trim()
  .split("\n");

const RUBS = `
.........KK.....
........KnnKK...
........KnnnnKK.
........KttnnnnK
......KK9KKttnnK
.....KA99K.KKttK
.....KAAK....KK.
....KAABK.......
.444K00K........
444440BK........
124455K.........
.2KKKK..........
`
  .trim()
  .split("\n");

const RUBS_FURTHER = `
..............KK.....
.............KnnKK...
.............KnnnnKK.
.........KK99KttnnnnK
........K99999KKttnnK
.......KA999KK..KKttK
.....KKAAAKK......KK.
.444K00AABK..........
4444400BKK...........
124455KK.............
.2KKKK...............
`
  .trim()
  .split("\n");

const MARKER_IN_FIST = `
.....KKK
....KjjK
...KKTjK
..KCTKK.
.9CTK...
99TK....
`
  .trim()
  .split("\n");

const boardWith = (...changes: readonly Placement[]): Grid =>
  stack(WHITEBOARD[0]?.length ?? 0, WHITEBOARD.length, [{ grid: WHITEBOARD, at: [0, 0] }, ...changes]);

const AT_THE_BOARD = stack(44, 32, [{ grid: bodyWith(NEAR_HANGS), at: [0, 0] }]);
const STEPPED_BACK = stack(44, 32, [{ grid: bodyWith(), at: [-4, 0] }]);
const PONDERS = stack(20, 15, [
  { grid: HAND_AT_CHIN, at: [0, 5] },
  { grid: MARKER_IN_FIST, at: [11, 1] },
]);

export const RESEARCHER: Look = {
  name: "researcher",
  slots: { 1: "H", 2: "h", 3: "C", 4: "H", 5: "h", 6: "j", 7: "k", 8: "K", 9: "b", 0: "C", A: "b", B: "n", D: "d" },
  head: headOf("b", "n", "d"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-4, -2] },
    away: { grid: HAT_AWAY, at: [-4, -2] },
  },
  carries: { grid: THING, at: [-3, -6] },
  work: [
    { name: "work1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "notes", at: [9, 13] } },
    { name: "work2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "longer", at: [9, 13] } },
  ],
  scenePoses: [
    {
      name: "draw1",
      grid: AT_THE_BOARD,
      facing: "toward",
      head: [9, 4],
      hand: { item: "board", at: [23, 0] },
      holds: { grid: DRAWS_FURTHER, at: [18, 7] },
    },
    {
      name: "draw2",
      grid: AT_THE_BOARD,
      facing: "toward",
      head: [9, 4],
      hand: { item: "begun", at: [23, 0] },
      holds: { grid: DRAWS, at: [18, 7] },
    },
    {
      name: "erase1",
      grid: AT_THE_BOARD,
      facing: "toward",
      head: [9, 4],
      hand: { item: "rubbed", at: [23, 0] },
      holds: { grid: RUBS, at: [18, 9] },
    },
    {
      name: "erase2",
      grid: AT_THE_BOARD,
      facing: "toward",
      head: [9, 4],
      hand: { item: "gone", at: [23, 0] },
      holds: { grid: RUBS_FURTHER, at: [18, 8] },
    },
    {
      name: "ponder1",
      grid: STEPPED_BACK,
      facing: "toward",
      head: [5, 4],
      hand: { item: "board", at: [23, 0] },
      holds: { grid: PONDERS, at: [5, 8] },
    },
    {
      name: "ponder2",
      grid: STEPPED_BACK,
      facing: "up",
      head: [4, 4],
      hand: { item: "board", at: [23, 0] },
      holds: { grid: PONDERS, at: [5, 8] },
    },
  ],
  hand: {
    notes: stack(17, 13, [
      { grid: NOTES, at: [0, 1] },
      { grid: MARKER_AT_WORK, at: [5, 0] },
    ]),
    longer: stack(17, 13, [
      { grid: NOTES_LONGER, at: [0, 1] },
      { grid: MARKER_AT_WORK, at: [5, 2] },
    ]),
    board: WHITEBOARD,
    begun: boardWith({ grid: LINE_BEGUN, at: [10, 7] }),
    rubbed: boardWith({ grid: BOX_RUBBED, at: [7, 7] }),
    gone: boardWith({ grid: BOX_GONE, at: [7, 7] }),
  },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 380],
        ["work2", 380],
        ["work1", 380],
        ["work2", 380],
        ["stand", 1000],
      ],
    },
    {
      name: "draw",
      steps: [
        ["draw1", 500],
        ["draw2", 300],
        ["draw1", 700],
      ],
    },
    {
      name: "erase",
      steps: [
        ["erase1", 300],
        ["erase2", 300],
        ["erase1", 300],
        ["erase2", 300],
      ],
    },
    {
      name: "ponder",
      steps: [
        ["ponder1", 900],
        ["ponder2", 900],
      ],
    },
  ],
};
