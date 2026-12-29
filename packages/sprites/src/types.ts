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

/** To the lower right, to the upper right, or bent over asleep. */
export type Facing = "toward" | "away" | "down";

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
  head: Readonly<Record<Facing, Grid>>;
  /** A hat or hair, and what goes round the neck. Without a `down`, the sleeping head wears the one of `toward`. */
  hat: Readonly<Record<"toward" | "away", Placement> & Partial<Record<"down", Placement>>>;
  /** Hangs over the legs while the character stands: a robe, an apron. */
  skirt?: Placement;
  /** The thing in the hand, from the hand's left pixel. Seen from behind, it is turned round. */
  carries?: Placement;
  /** What it does at work, after the poses that everybody has. */
  work?: readonly Pose[];
  /** The drawings of the thing at work, by the `item` that a pose names. */
  hand?: Readonly<Record<string, Grid>>;
}
