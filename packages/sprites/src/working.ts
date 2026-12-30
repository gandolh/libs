import { STAND } from "./body.js";
import { stack } from "./compose.js";
import type { Grid, Placement } from "./types.js";
import { TOWARD_1 } from "./walk.js";

const TRUNK = `
...........KKKKKKKKKK...........
..........K1111311112K..........
..........K1111311112K..........
..........KK111311112K..........
...........K111311122K..........
...........KDDDDDDDDDK..........
...........K111311122K..........
...........KK1131122KK..........
`
  .trim()
  .split("\n");

export const NEAR_HANGS: Placement = {
  grid: [".K44.", "K444.", "K005K", "KAABK", "KAABK", "K99K.", ".KK.."],
  at: [9, 15],
};
export const NEAR_HOLDS: Placement = {
  grid: [".K44.....", "K444.....", "K005K....", "KAABKKK..", "KBAAAAAK.", ".KBBBBBK.", "..KKKKK.."],
  at: [9, 15],
};
const FAR_HOLDS: Placement = {
  grid: ["..444K.", "..4445K", "..K005K", "KKKAABK", "KAAABK.", "KBBBK..", ".KKK..."],
  at: [17, 15],
};
export const FAR_REACHES: Placement = {
  grid: ["444KKKK...", "4440AAAKK.", "455BBAAAAK", "2KKKKKBBBK", ".....KKKKK"],
  at: [19, 15],
};
export const FAR_LIFTS: Placement = {
  grid: ["......KAAK", ".....KAABK", "....KAABK.", ".44K000K..", "2444445K..", "124455K...", ".2KKKK...."],
  at: [18, 12],
};

export const NEAR_LIFTS: Placement = {
  grid: ["KAAK......", "KBAAK.....", ".KBAAK....", "..K000K44.", "..K5444444", "...K554444", "....KKKK4."],
  at: [4, 12],
};
export const FAR_HANGS: Placement = {
  grid: ["444K.", "4445K", "K005K", "KKABK", "KKABK", "KK99K", "..KK."],
  at: [18, 15],
};

const NEAR_AT_EYE: Placement = {
  grid: [".....KAAK", "...KAABK.", ".440BBK..", "K445KK...", "K55K.....", ".KK......"],
  at: [9, 14],
};
const FAR_AT_EYE: Placement = {
  grid: ["..KAAK", "44KABK", "4400K.", "455K..", ".KK..."],
  at: [19, 14],
};

const FAR_BENT: Placement = { grid: ["444K.", "4445K", "4555K", "2KKK."], at: [19, 15] };

const LEGS_AT = 22;

export function bodyWith(...arms: readonly Placement[]): Grid {
  const legs = STAND.slice(LEGS_AT);
  return stack(32, 32, [{ grid: TRUNK, at: [0, 14] }, { grid: legs, at: [0, LEGS_AT] }, ...arms]);
}

export function moved(body: Grid, by: number): Grid {
  return stack(32, 32, [{ grid: body, at: [by, 0] }]);
}

export const HOLDS = bodyWith(NEAR_HOLDS, FAR_HOLDS);
export const HOLDS_AND_REACHES = bodyWith(NEAR_HOLDS, FAR_REACHES);
export const REACHES = bodyWith(NEAR_HANGS, FAR_REACHES);
export const RUBS = bodyWith(NEAR_HANGS, FAR_BENT);
export const LOOKS_THROUGH = bodyWith(NEAR_AT_EYE, FAR_AT_EYE);
export const LIFTS = bodyWith(NEAR_HANGS, FAR_LIFTS);
export const STEPS_ASIDE = stack(32, 32, [{ grid: TOWARD_1, at: [-3, 0] }]);

export const PENCIL_AT_WORK = `
.......KKK
......KRRK
.....KHhRK
....KHhKK.
...KHhK...
.K99hK....
.K9999K...
KK9999K...
K.KKKK....
`
  .trim()
  .split("\n");

export const HAND_AT_CHIN = `
.........KKKK.
........K9999K
.K44....K999AK
K444.....KAABK
K4445....KAABK
K0005KKKKK000K
KAAAAAAA99K44K
KBAAAAAA999K5K
.KBBBBBB99KKK.
..KKKKKKKK....
`
  .trim()
  .split("\n");
