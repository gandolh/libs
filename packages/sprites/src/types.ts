/** One string per row and one character per art pixel: a palette key, or "." where nothing is drawn. */
export type Grid = readonly string[];

/** A pixel, counted from the upper left corner. */
export type Point = readonly [x: number, y: number];

interface Swatch {
  name: string;
  /** `#rrggbb`, or `#rrggbbaa` for a see-through shadow. */
  day: string;
  night: string;
  /** A window, a lamp or a screen: it gives light at night, so the muted-colour rule doesn't hold it. */
  lit?: true;
}

/** The colours by their key, one character each. */
export type Palette = Readonly<Record<string, Swatch>>;

/** One finished picture. `anchor` is the pixel that stands on the floor point the picture is placed at. */
export interface Frame {
  name: string;
  grid: Grid;
  anchor: Point;
  /** Pixels that may stand alone, such as a spark. */
  alone?: readonly Point[];
}

/** A grid and where its upper left pixel goes. */
export interface Placement {
  grid: Grid;
  at: Point;
}

/** To the lower right, to the upper right, bent over asleep, or to the lower right with a look up. */
export type Facing = "toward" | "away" | "down" | "up";

/** The body shared by every character. Some letters are slots that a look fills with its own colours. */
export interface Pose {
  name: string;
  grid: Grid;
  facing: Facing;
  /** Where the head's upper left pixel goes. */
  head: Point;
  /** The left pixel of the hand that carries the character's thing. Absent, the thing is put away. */
  carries?: Point;
  /** Which drawing of the thing at work goes with this pose, and where. */
  hand?: { item: string; at: Point };
  /** Drawn last: what everybody holds in this pose, such as the mug, or what comes with it, such as a flash. */
  holds?: Placement;
  /** Sits, so it is shorter than the standing poses. */
  low?: true;
}

/** One character: its colours, and what is drawn over the shared body. Every `at` of a hat or a skirt is from the head. */
export interface Look {
  name: string;
  /**
   * The palette key for each slot of the body: 1 and 2 the top and its shade, 3 its trim down the front, D the band at
   * the waist, 4 and 5 the sleeves, 0 a band on the sleeve, A and B the forearms, 6 and 7 the legs (7 is the far one),
   * 8 the shoes, 9 the hands. Left out, 0 and A take 4, B takes 5 and D takes 3: a plain sleeve down to the hand, and
   * a waist like the trim.
   */
  slots: Readonly<Record<string, string>>;
  /** Without an `up`, the head that looks up is the one of `toward`. */
  head: Readonly<Record<Exclude<Facing, "up">, Grid> & Partial<Record<"up", Grid>>>;
  /** A hat or hair, and what goes round the neck. Without a `down` or an `up`, the head wears the one of `toward`. */
  hat: Readonly<Record<"toward" | "away", Placement> & Partial<Record<"down" | "up", Placement>>>;
  /** Hangs over the legs while the character stands: a robe, an apron. */
  skirt?: Placement;
  /** The thing in the hand, from the hand's left pixel. Seen from behind, it is turned round. */
  carries?: Placement;
  /** The pictures of its gesture at work, after the poses that everybody has. */
  work?: readonly Pose[];
  /** Its gesture and the scenes of its trade. `repertoireOf` adds the three that everybody has. */
  scenes?: Repertoire;
  /** The pictures of the scenes of its trade. */
  scenePoses?: readonly Pose[];
  /** The drawings of the thing at work and in a scene, by the `item` that a pose names. */
  hand?: Readonly<Record<string, Grid>>;
}

/** A picture, by the name of its pose, and how many milliseconds it stays. */
export type Step = readonly [pose: string, ms: number];

/**
 * A few pictures that show one thing being done. The first one shows it alone, because that one stays when nothing
 * moves. Its frames are `<look>/<pose>`: `sceneFrames` gives them, and `characterFrames` those of a gesture.
 */
export interface Scene {
  name: string;
  steps: readonly Step[];
}

/** One character's scenes. The names are `gesture`, those of its trade, then `think`, `ask` and `cheer`. */
export type Repertoire = readonly Scene[];

/**
 * What somebody may be doing, for every screen that shows it. A screen maps what it knows to these, and leaves out what
 * it can't know: nobody is shown asking or done on a guess. `think`, `ask` and `cheer` are the scenes for `think`, `ask`
 * and `done`, the others of a repertoire are for `work`, and the pose `asleep` is for `sleep`.
 */
export type Activity = "idle" | "think" | "work" | "ask" | "wait" | "done" | "fail" | "sleep";
