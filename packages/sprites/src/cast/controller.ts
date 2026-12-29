import { headOf } from "../heads.js";
import { HAMMERING } from "../body.js";
import type { Look } from "../types.js";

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
  hand: { raised: BATON_UP, struck: BATON_DOWN },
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
  ],
};
