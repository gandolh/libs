import type { Frame, Grid, Look, Placement, Point, Pose } from "./types.js";

/**
 * A picture of `width` by `height` with the layers laid over each other, the later ones on top. A "." covers nothing,
 * and what falls outside is cut off.
 */
export function stack(width: number, height: number, layers: readonly Placement[]): Grid {
  const rows = Array.from({ length: height }, () => Array.from({ length: width }, () => "."));
  for (const { grid, at } of layers) {
    grid.forEach((row, dy) => {
      [...row].forEach((key, dx) => {
        const target = rows[at[1] + dy];
        const x = at[0] + dx;
        if (key !== "." && target?.[x] !== undefined) target[x] = key;
      });
    });
  }
  return rows.map((row) => row.join(""));
}

const PLAIN: Readonly<Record<string, string>> = { 0: "4", A: "4", B: "5", D: "3" };

function dress(name: string, grid: Grid, slots: Look["slots"]): Grid {
  return grid.map((row) =>
    row.replace(/[\dABD]/g, (slot) => {
      const key = slots[slot] ?? slots[PLAIN[slot] ?? ""];
      if (key === undefined) throw new Error(`${name}: no colour for slot ${slot}`);
      return key;
    }),
  );
}

function turnedInHand({ grid, at: [x, y] }: Placement): Placement {
  const width = grid[0]?.length ?? 0;
  return { grid: grid.map((row) => [...row].reverse().join("")), at: [2 - x - width, y] };
}

/**
 * One character's look on every pose of the shared body and on its own at work: body, skirt, head and hat, then the
 * thing in the hand. The frames are named `<look>/<pose>`. With `empty`, the hands hold nothing, which is how
 * `checkCharacter` wants them. Throws when the look has no colour for a slot or no drawing for a thing that a pose names.
 */
export function characterFrames(
  shared: readonly Pose[],
  look: Look,
  anchor: Point,
  { empty = false }: { empty?: boolean } = {},
): Frame[] {
  return posesOf(shared, look).map((pose) => {
    const name = `${look.name}/${pose.name}`;
    const layers: Placement[] = [{ grid: pose.grid, at: [0, 0] }];
    const put = ({ grid, at }: Placement, from: Point) => {
      layers.push({ grid, at: [from[0] + at[0], from[1] + at[1]] });
    };
    if (look.skirt && !pose.low) put(look.skirt, pose.head);
    layers.push({ grid: look.head[pose.facing] ?? look.head.toward, at: pose.head });
    put(look.hat[pose.facing] ?? look.hat.toward, pose.head);
    if (pose.hand && !empty) {
      const thing = look.hand?.[pose.hand.item];
      if (!thing) throw new Error(`${name}: nothing drawn for ${pose.hand.item}`);
      layers.push({ grid: thing, at: pose.hand.at });
    }
    if (pose.carries && look.carries && !empty) {
      put(pose.facing === "away" ? turnedInHand(look.carries) : look.carries, pose.carries);
    }
    if (pose.holds && !empty) layers.push(pose.holds);
    const dressed = layers.map((layer) => ({ ...layer, grid: dress(name, layer.grid, look.slots) }));
    return { name, grid: stack(pose.grid[0]?.length ?? 0, pose.grid.length, dressed), anchor };
  });
}

/** The shared poses, then the look's own at work: the order of `characterFrames`. */
export function posesOf(shared: readonly Pose[], { work = [] }: Pick<Look, "work">): readonly Pose[] {
  return [...shared, ...work];
}
