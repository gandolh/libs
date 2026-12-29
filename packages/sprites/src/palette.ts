import type { Palette } from "./types.js";

/**
 * Every colour, once by day and once by night. 32 at most.
 *
 * A strong red, amber or green means a status on the screens that show these people, so everything but a light keeps
 * to muted colours. Two keys may share a day value: `o`, `O` and `e` are a floor and a wall where a lamp shines on them
 * at night.
 */
export const PALETTE: Palette = {
  K: { name: "ink", day: "#2c2738", night: "#100f19" },
  x: { name: "shadow", day: "#2c273838", night: "#08071266" },

  W: { name: "wall, lit side", day: "#dcd8e2", night: "#45435c" },
  V: { name: "wall, shaded side", day: "#c6c2d2", night: "#37354c" },
  e: { name: "wall, lamplit", day: "#c6c2d2", night: "#75605a" },
  C: { name: "cream", day: "#f3efe8", night: "#8a879e" },

  f: { name: "floor", day: "#d2b496", night: "#4b4254" },
  g: { name: "floor line", day: "#b7977a", night: "#3a3346" },
  p: { name: "floor, from the window", day: "#ecd5b4", night: "#6a6890" },
  o: { name: "floor, lamplit", day: "#d2b496", night: "#876753" },
  O: { name: "floor, edge of the lamplight", day: "#d2b496", night: "#655152" },

  n: { name: "wood, light", day: "#b08763", night: "#6b5350" },
  m: { name: "wood", day: "#8c6749", night: "#4f3e42" },
  d: { name: "wood, dark", day: "#644836", night: "#352b33" },

  r: { name: "plum, light", day: "#b08fa9", night: "#6a5470" },
  R: { name: "plum", day: "#8b6a8a", night: "#4c3c58" },

  i: { name: "indigo, light", day: "#7787b5", night: "#525c88" },
  j: { name: "indigo", day: "#56649a", night: "#3b4470" },
  k: { name: "indigo, dark", day: "#3a4270", night: "#272d4e" },

  a: { name: "skin", day: "#e6bd9b", night: "#b08d7e" },
  b: { name: "skin, shaded", day: "#c5957a", night: "#8a6a66" },
  H: { name: "straw", day: "#f3e8c2", night: "#cbbd97" },
  h: { name: "straw, shaded", day: "#d6c28f", night: "#9a8c72" },

  T: { name: "steel, light", day: "#c3c6d4", night: "#8d90a8" },
  t: { name: "steel", day: "#82869b", night: "#5a5d75" },
  L: { name: "leaf, light", day: "#93a98b", night: "#566a5e" },
  l: { name: "leaf", day: "#647d6c", night: "#3a4b48" },

  Y: { name: "lamp", day: "#efe2c8", night: "#ffdf98", lit: true },
  P: { name: "window, high", day: "#d3e6f0", night: "#93b3ec", lit: true },
  Q: { name: "window, low", day: "#b2d0e2", night: "#6d8bd0", lit: true },
  S: { name: "screen, bright", day: "#8fa6b8", night: "#8ff0ea", lit: true },
  s: { name: "screen", day: "#46506b", night: "#2f8ea6", lit: true },
};
