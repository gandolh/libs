import type { Frame, Grid, Palette, Pose } from "./types.js";

const MAX_COLOURS = 32;
const HEX = /^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/;
const STATUS_STRENGTH = 0.34;

function warmStrength(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
  const isBlueOrPurple = b > r && b >= g;
  return isBlueOrPurple ? 0 : Math.max(r, g, b) - Math.min(r, g, b);
}

/** What is wrong with a palette, a line for each: a 33rd colour, a value that isn't hex, a strong colour that isn't lit. */
export function checkPalette(palette: Palette): string[] {
  const problems: string[] = [];
  const entries = Object.entries(palette);
  if (entries.length > MAX_COLOURS) problems.push(`${entries.length} colours, ${MAX_COLOURS} at most`);
  for (const [key, swatch] of entries) {
    for (const time of ["day", "night"] as const) {
      const hex = swatch[time];
      const at = `${key} (${swatch.name}) by ${time}`;
      if (!HEX.test(hex)) problems.push(`${at}: "${hex}" is not #rrggbb or #rrggbbaa`);
      else if (!swatch.lit && warmStrength(hex) > STATUS_STRENGTH) {
        problems.push(`${at}: ${hex} is as strong as a status colour`);
      }
    }
  }
  return problems;
}

const isSolid = (palette: Palette, key: string | undefined): boolean => {
  const day = key === undefined ? undefined : palette[key]?.day;
  return day !== undefined && day.length === "#rrggbb".length;
};

/** What is wrong with a frame, a line for each: an unknown colour, a row of another length, a pixel that stands alone. */
export function checkFrame({ name, grid, alone = [] }: Frame, palette: Palette): string[] {
  const problems: string[] = [];
  const width = grid[0]?.length ?? 0;
  const solidAt = (x: number, y: number): boolean => isSolid(palette, grid[y]?.[x]);
  grid.forEach((row, y) => {
    if (row.length !== width) problems.push(`${name}: row ${y} is ${row.length} wide, the first row is ${width}`);
    [...row].forEach((key, x) => {
      if (key !== "." && !(key in palette)) problems.push(`${name}: no colour ${key} at ${x},${y}`);
      if (!solidAt(x, y) || alone.some(([ax, ay]) => ax === x && ay === y)) return;
      const around = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => [dx, dy] as const));
      const hasNeighbour = around.some(([dx, dy]) => (dx !== 0 || dy !== 0) && solidAt(x + dx, y + dy));
      if (!hasNeighbour) problems.push(`${name}: a lone pixel at ${x},${y}`);
    });
  });
  return problems;
}

/**
 * What is wrong with one character's frames, a line for each: a pose off the floor row of the first, or one that is over
 * a pixel taller or shorter and isn't `low`. Give it the figure alone (`empty`): a raised hammer makes nobody taller.
 */
export function checkCharacter(
  character: string,
  frames: readonly (Pick<Pose, "name" | "low"> & { grid: Grid })[],
  palette: Palette,
): string[] {
  const problems: string[] = [];
  const measured = frames.map(({ name, low, grid }) => {
    const rows = grid.flatMap((row, y) => ([...row].some((key) => isSolid(palette, key)) ? [y] : []));
    const floor = rows.at(-1) ?? -1;
    return { name, low, floor, height: floor - (rows[0] ?? 0) + 1 };
  });
  const [first, ...rest] = measured;
  if (!first) return problems;
  for (const { name, low, floor, height } of rest) {
    if (floor !== first.floor) {
      problems.push(`${character}: ${name} stands on row ${floor}, ${first.name} on row ${first.floor}`);
    }
    if (!low && Math.abs(height - first.height) > 1) {
      problems.push(`${character}: ${name} is ${height} tall, ${first.name} is ${first.height}`);
    }
  }
  return problems;
}
