import { headOf } from "../heads.js";
import { LOOKING } from "../looking.js";
import type { Look } from "../types.js";

const HAT_TOWARD = `
........K....
......KKnK...
...KKKnnnKK..
..KnnmnmmmmK.
.KnmmmmmmmmmK
.KmmmmmmKmmKK
.KmmmKKK.KK..
`
  .trim()
  .split("\n");

const HAT_AWAY = `
....K........
...KnKK......
..KKnnnKKKK..
.KmmmmnmnnmK.
.KmmmmmmmmnmK
.KmmmmmmmmmmK
`
  .trim()
  .split("\n");

export const HELPER: Look = {
  name: "helper",
  slots: { 1: "T", 2: "t", 3: "T", 4: "T", 5: "t", 6: "k", 7: "K", 8: "d", 9: "b", D: "t" },
  head: headOf("b", "n", "m"),
  hat: {
    toward: { grid: HAT_TOWARD, at: [0, -2] },
    away: { grid: HAT_AWAY, at: [0, -2] },
  },
  work: LOOKING,
};
