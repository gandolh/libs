import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import { BENDS_CLOSER } from "../looking.js";
import type { Look } from "../types.js";
import { FAR_REACHES, LOOKS_THROUGH, NEAR_HANGS, bodyWith, moved } from "../working.js";

const HAT_TOWARD = `
.........KKKKK....
.......KKiijiiKK..
......KiiiijiiiiK.
.....KiiiiijiiiiiK
.....KiiiijjiiijjK
.KKKKKjjjjjjjjjjjK
KiiiiijjjjKKKKKjjK
KKjjjjjjKKnnnnnKKK
..KKKKKKKnnn......
`
  .trim()
  .split("\n");

const HAT_AWAY = `
.....KKKKK.....
...KKiijiiKK...
..KiiiijiiiiK..
.KiiiiijiiiiiK.
.KiiiijjiiiijK.
.KjjjjjjjjjjjK.
.KiiiiiiijjjK..
.KKjjjjjjjjKK..
...KKKKKKKK....
`
  .trim()
  .split("\n");

const THING = `
..KKKK.....
KKKTTKKKKK.
KTTTTTTTHK.
KKKKKKKKKKK
KttKPPKttt9
KtKPCQQKt99
KtKPQQQKt99
KttKQQKtttK
KKKKKKKKKKK
`
  .trim()
  .split("\n");

const CAMERA_UP = `
...KKKK......
KKKKTTKKKK...
KTTTTTTTHKKK.
KtttttttKTPPK
KttttttKTPCPK
KttttttKTPQQK
K99tttttKTQQK
.99KKK99KKKK.
...KKK99K....
`
  .trim()
  .split("\n");

const FLASH = `
.....h......
.....Y......
..h.hYh.h...
...YYYYY....
..hYYYYYh...
hYYYYYYYYYh.
..hYYYYYh...
...YYYYY....
..h.hYh.h...
.....Y......
.....h......
`
  .trim()
  .split("\n");

const TRIPOD = `
....KKKKK....
....KTTtK....
...KTKtKTK...
...KTKtKTK...
...KTKtKTK...
..KTKKtKKTK..
..KTK.K.KTK..
..KTK...KTK..
.KTK.....KTK.
.KTK.....KTK.
.KTK.....KTK.
KTK.......KTK
KKK.......KKK
`
  .trim()
  .split("\n");

const CAMERA = `
...KKKK......
KKKKTTKKKK...
KTTTTTTTHKKK.
KtttttttKTPPK
KttttttKTPCPK
KttttttKTPQQK
KtttttttKTQQK
KttttttttKKK.
KKKKKKKKKK...
`
  .trim()
  .split("\n");

const HAND_ON_LENS = `
.............KK..
............K99K.
44..........K99K.
4444KKKKKKKKK999K
44400AAAAAAA9999K
44550BBBBBA9999K.
.KKKKKKKKKKKKKK..
`
  .trim()
  .split("\n");

const LONGER_LENS = `
KKKK..
TtTKK.
TtTPPK
TtTCPK
TtTPQK
TtTPQK
KKKKK.
`
  .trim()
  .split("\n");

const HAND_UNDER_LENS = `
................
...........KKKK.
44........K9999K
4444KKKKKK99999K
44400AAAAAA999K.
44550BBBBBAKKK..
.KKKKKKKKKKK....
`
  .trim()
  .split("\n");

const ON_A_TRIPOD = stack(13, 22, [
  { grid: TRIPOD, at: [0, 9] },
  { grid: CAMERA, at: [0, 0] },
]);
const BENT = moved(BENDS_CLOSER, -4);
const BESIDE = moved(bodyWith(NEAR_HANGS, FAR_REACHES), -4);
const BESIDE_IT = moved(bodyWith(NEAR_HANGS), -4);

/** A cap worn backwards and a camera. */
export const CAPTURER: Look = {
  name: "screen-capturer",
  slots: { 1: "r", 2: "R", 3: "r", 4: "r", 5: "R", 6: "t", 7: "K", 8: "C", 9: "a", A: "a", B: "b", D: "R" },
  head: headOf("a", "b", "n"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-5, -2] },
    away: { grid: HAT_AWAY, at: [-1, -2] },
  },
  carries: { grid: THING, at: [-9, -5] },
  work: [
    { name: "work1", grid: LOOKS_THROUGH, facing: "toward", head: [9, 4], hand: { item: "camera", at: [15, 7] } },
    {
      name: "work2",
      grid: LOOKS_THROUGH,
      facing: "toward",
      head: [9, 4],
      hand: { item: "camera", at: [15, 7] },
      holds: { grid: FLASH, at: [20, 0] },
    },
  ],
  scenePoses: [
    { name: "focus1", grid: BENT, facing: "toward", head: [8, 5], hand: { item: "tripod", at: [19, 7] } },
    { name: "focus2", grid: BESIDE, facing: "up", head: [5, 4], hand: { item: "tripod", at: [19, 7] } },
    { name: "lens1", grid: BESIDE_IT, facing: "toward", head: [5, 5], hand: { item: "turned", at: [15, 7] } },
    { name: "lens2", grid: BESIDE_IT, facing: "toward", head: [5, 5], hand: { item: "turnedOn", at: [15, 7] } },
  ],
  hand: {
    tripod: ON_A_TRIPOD,
    turned: stack(17, 22, [
      { grid: ON_A_TRIPOD, at: [3, 0] },
      { grid: HAND_ON_LENS, at: [0, 6] },
    ]),
    turnedOn: stack(17, 22, [
      { grid: ON_A_TRIPOD, at: [3, 0] },
      { grid: LONGER_LENS, at: [11, 1] },
      { grid: HAND_UNDER_LENS, at: [0, 6] },
    ]),
    camera: CAMERA_UP,
  },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 1000],
        ["work2", 130],
        ["work1", 500],
        ["stand", 2900],
      ],
    },
    {
      name: "focus",
      steps: [
        ["focus1", 900],
        ["focus2", 600],
      ],
    },
    {
      name: "lens",
      steps: [
        ["lens1", 350],
        ["lens2", 350],
        ["lens1", 350],
        ["lens2", 350],
      ],
    },
  ],
};
