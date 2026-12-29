import type { Grid, Look } from "./types.js";

const HEAD_TOWARD = `
...KKKKKKK...
..KdddddddK..
.KdddddddddK.
.KdddddddddK.
.KdddaaaaaaK.
.KddaaaaaaaK.
.KdbaaKaaKaK.
.KbbaaKaaKaK.
..KbaaaaaaaK.
..KbbaaaaaK..
...KKKKKKK...
`
  .trim()
  .split("\n");

const HEAD_AWAY = `
...KKKKKKK...
..KdddddddK..
.KdddddddddK.
.KdddddddddK.
.KdddddddddK.
.KdddddddddK.
.KddddddddaK.
.KddddddddaK.
..KddddddbK..
..KKddddbKK..
....KKKKK....
`
  .trim()
  .split("\n");

const HEAD_ASLEEP = `
...KKKKKKK...
..KdddddddK..
.KdddddddddK.
.KdddddddddK.
.KdddaaaaaaK.
.KddaaaaaaaK.
.KdbaaaaaaaK.
.KbbaKKaKKaK.
..KbaaaaaaaK.
..KbbaaaaaK..
...KKKKKKK...
`
  .trim()
  .split("\n");

const HEAD_UP = `
...KKKKKKK...
..KdddddddK..
.KdddddddddK.
.KdddddddddK.
.KdddaaaaaaK.
.KddaaKaaKaK.
.KdbaaKaaKaK.
.KbbaaaaaaaK.
..KbaaaaaaaK.
..KbbaaaaaK..
...KKKKKKK...
`
  .trim()
  .split("\n");

const HEADS = { toward: HEAD_TOWARD, away: HEAD_AWAY, down: HEAD_ASLEEP, up: HEAD_UP };

export function headOf(skin: string, shade: string, hair: string): Look["head"] {
  const tones: Readonly<Record<string, string>> = { a: skin, b: shade, d: hair };
  const inTones = (grid: Grid) => grid.map((row) => row.replace(/[abd]/g, (key) => tones[key] ?? key));
  return { toward: inTones(HEADS.toward), away: inTones(HEADS.away), down: inTones(HEADS.down), up: inTones(HEADS.up) };
}
