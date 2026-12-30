import { stack } from "../compose.js";
import { headOf } from "../heads.js";
import type { Grid, Look } from "../types.js";
import { FAR_LIFTS, HOLDS, NEAR_HANGS, bodyWith, moved } from "../working.js";

const HAT_TOWARD = `
............KKKKK..
..........KKkkkkKK.
........KKkkKKKkkkK
.......KkkKKKKKKKkK
......KkKKKKKKKKKKK
......KKKKKKKKKKKK.
..KKK.KkKKKKKKKKK..
..KRRKKKKKKKK......
..KKHHHKKKKK.......
....KKHHHK.........
......KKHCK........
........KK.........
`
  .trim()
  .split("\n");

const HAT_AWAY = `
......KKKKK......
....KKkkkkKK.....
...KkkKKKkkKK....
..KkKKKKKKKkKK...
..KkKKKKKKKKKK...
..KKKKKKKKKKKK...
..KkKKKKKKKKKKKKK
..KKKKKKKKKKKKKRK
..KKKKKKKKKKHHRKK
..KKKKKKKKHHHKK..
...KKKKKKKKKK....
`
  .trim()
  .split("\n");

const THING = `
...KKKKKK...
...KCCCCK...
...KCttCK...
...KCCCCK...
KKKKttttKKKK
KTKTTTTTTKTK
KKKKKKKKKKKK
.KLLLLLLLLK.
KLCLCLCLCLLK
KLLLLLLLLL99
KLLCLCLCLC99
KllllllllllK
KKKKKKKKKKKK
`
  .trim()
  .split("\n");

const STAND_OF_IT = `
.....KnK...
.....KnK...
.....KnK...
.....KnK...
.....KnK...
.....KnK...
....KKnKK..
....KnnnK..
....KKKKK..
`
  .trim()
  .split("\n");

const MACHINE = `
KKKKttttKKKK
KTKTTTTTTKTK
KKKKKKKKKKKK
.KLLLLLLLLK.
KLCLCLCLCLLK
KLLLLLLLLLLK
KLLCLCLCLCLK
KllllllllllK
KKKKKKKKKKKK
`
  .trim()
  .split("\n");

const SHEET = `
KKKKKK
KCCCCK
KCttCK
KCCCCK
KCttCK
`
  .trim()
  .split("\n");

const HANDS_DOWN_UP = `
...........KKK.
.KKKKKKKKKK999K
444400CCCCC999K
455500TTTTTKKK.
KKKKKKKKK99K...
K44400CCC999K..
K55500TTT99K...
.KKKKKKKKKK....
`
  .trim()
  .split("\n");

const HANDS_UP_DOWN = `
...............
.KKKKKKKKKKKKK.
444400CCCCC999K
455500TTTTT999K
KKKKKKKKKKKKKK.
K44400CCC999K..
K55500TTT999K..
.KKKKKKKKKKK...
`
  .trim()
  .split("\n");

const PULLED_SHEET = `
KKKKKKKK
KCCCCCCK
KCttttCK
KCCCCCCK
KCtttCCK
KCCCCCCK
KCttttCK
KCCCCCCK
KCttCCCK
KCCCCCCK
`
  .trim()
  .split("\n");

const GRIPS = `
.KKK.
K999K
K9999
K999K
KKKK.
`
  .trim()
  .split("\n");

const SHEET_READ = `
KKKKKKKKKK.
KCCCCCCCCK.
KCttttCCCK.
KCCCCCCCCK.
KCttttttCK.
KCCCCCCCCK.
99tttttCC99
99CCCCCCC99
KCttttCCCK.
KCCCCCCCCK.
KKKKKKKKKK.
`
  .trim()
  .split("\n");

const CRUMPLED = `
...KKK..KK..
.KKCCCKKCCK.
KCCCTTCCCCTK
KTCCCCTCCTCK
99CTCCCCC999
999CTTCCT999
99CCCCTCCC99
KCTCCTCCTCK.
.KKCCCKKKK..
...KKK......
`
  .trim()
  .split("\n");

const BALL = `
.KKKK..
KCCTCK.
KCTCCTK
KTCCTCK
.KCTCK.
..KKK..
`
  .trim()
  .split("\n");

const AT_THE_DESK = moved(bodyWith(), -4);
const PULLS = moved(bodyWith(NEAR_HANGS, FAR_LIFTS), -4);
const HOLDS_IT = moved(HOLDS, -4);
const MACHINE_ALONE = stack(12, 18, [
  { grid: MACHINE, at: [0, 0] },
  { grid: STAND_OF_IT, at: [0, 9] },
]);
const machineWith = (sheet: Grid, at: number): Grid =>
  stack(12, 23, [
    { grid: sheet, at: [at, 0] },
    { grid: MACHINE_ALONE, at: [0, 5] },
  ]);

export const WRITER: Look = {
  name: "brief-writer",
  slots: { 1: "R", 2: "k", 3: "C", 4: "C", 5: "T", 0: "K", 6: "t", 7: "K", 8: "d", 9: "n", D: "R" },
  head: headOf("n", "m", "K"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [-6, -4] },
    away: { grid: HAT_AWAY, at: [-2, -4] },
  },
  carries: { grid: THING, at: [-10, -7] },
  work: [
    { name: "work1", grid: AT_THE_DESK, facing: "toward", head: [5, 4], hand: { item: "typed", at: [5, 0] } },
    { name: "work2", grid: AT_THE_DESK, facing: "toward", head: [5, 5], hand: { item: "typedOn", at: [5, 0] } },
  ],
  scenePoses: [
    { name: "proof1", grid: PULLS, facing: "toward", head: [5, 4], hand: { item: "pulled", at: [5, 0] } },
    { name: "proof2", grid: HOLDS_IT, facing: "toward", head: [5, 5], hand: { item: "read", at: [5, 0] } },
    { name: "crumple1", grid: HOLDS_IT, facing: "toward", head: [5, 4], hand: { item: "crumpled", at: [5, 0] } },
    { name: "crumple2", grid: HOLDS_IT, facing: "toward", head: [5, 5], hand: { item: "squeezed", at: [5, 0] } },
  ],
  hand: {
    pulled: stack(27, 32, [
      { grid: machineWith(PULLED_SHEET, 2), at: [15, 5] },
      { grid: GRIPS, at: [14, 7] },
    ]),
    read: stack(27, 32, [
      { grid: MACHINE_ALONE, at: [15, 10] },
      { grid: SHEET_READ, at: [0, 13] },
    ]),
    crumpled: stack(27, 32, [
      { grid: MACHINE_ALONE, at: [15, 10] },
      { grid: BALL, at: [13, 24] },
      { grid: CRUMPLED, at: [0, 13] },
    ]),
    squeezed: stack(27, 32, [
      { grid: MACHINE_ALONE, at: [15, 10] },
      { grid: BALL, at: [13, 24] },
      { grid: BALL, at: [3, 14] },
      { grid: ["999", "999", "99K"], at: [0, 15] },
      { grid: ["999", "999", "K99"], at: [8, 15] },
    ]),
    typed: stack(27, 32, [
      { grid: machineWith(SHEET, 4), at: [15, 5] },
      { grid: HANDS_DOWN_UP, at: [6, 12] },
    ]),
    typedOn: stack(27, 32, [
      { grid: machineWith(SHEET, 3), at: [15, 5] },
      { grid: HANDS_UP_DOWN, at: [6, 12] },
    ]),
  },
  scenes: [
    {
      name: "gesture",
      steps: [
        ["work1", 170],
        ["work2", 170],
        ["work1", 170],
        ["work2", 170],
        ["work1", 170],
        ["work2", 170],
        ["work1", 170],
        ["work2", 170],
        ["stand", 1000],
      ],
    },
    {
      name: "proof",
      steps: [
        ["proof1", 600],
        ["proof2", 1200],
      ],
    },
    {
      name: "crumple",
      steps: [
        ["crumple1", 380],
        ["crumple2", 380],
        ["crumple1", 380],
        ["crumple2", 500],
      ],
    },
  ],
};
