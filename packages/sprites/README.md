# sprites

Pixel people for the estate's screens: a shared body in 15 poses, 15 characters laid over it, one palette by day and by
night, the functions that make a frame of them, and the checks on the art. The library ships grids of text and no
image, and it imports nothing. The consumer brings the way to the screen.

## Bundles

| File | Entry | What it holds |
|---|---|---|
| `sprites.js` | `src/index.ts` | Runs anywhere (a browser, Node, a Claude Code mod): the people, the palette, the functions and the checks |

The app provides nothing. The bundle has no `import`, uses no DOM and does nothing when it is loaded but build its data.
That data is 62 KB of text (12 KB gzipped), so a page that shows a baked sheet keeps it out of its own script.

## API

```ts
export type Grid = readonly string[];
export type Point = readonly [x: number, y: number];
export type Palette = Readonly<Record<string, { name: string; day: string; night: string; lit?: true }>>;
export interface Frame {
  name: string;
  grid: Grid;
  anchor: Point;
  alone?: readonly Point[];
}
export interface Placement {
  grid: Grid;
  at: Point;
}
export type Facing = "toward" | "away" | "down";
export interface Pose {
  name: string;
  grid: Grid;
  facing: Facing;
  head: Point;
  carries?: Point;
  hand?: { item: string; at: Point };
  holds?: Placement;
  low?: true;
}
export interface Look {
  name: string;
  slots: Readonly<Record<string, string>>;
  head: Readonly<Record<Facing, Grid>>;
  hat: Readonly<Record<"toward" | "away", Placement> & Partial<Record<"down", Placement>>>;
  skirt?: Placement;
  carries?: Placement;
  work?: readonly Pose[];
  hand?: Readonly<Record<string, Grid>>;
}

export const PALETTE: Palette;
export const POSES: readonly Pose[];
export const STANDS_AT: Point; // [16, 29]
export const CAST: readonly Look[];
export const BUILDER: Look; // CAST's brief-builder
export const CAPTURER: Look; // CAST's screen-capturer

export function stack(width: number, height: number, layers: readonly Placement[]): Grid;
export function posesOf(shared: readonly Pose[], look: Pick<Look, "work">): readonly Pose[];
export function characterFrames(
  shared: readonly Pose[],
  look: Look,
  anchor: Point,
  options?: { empty?: boolean },
): Frame[];

export function checkPalette(palette: Palette): string[];
export function checkFrame(frame: Frame, palette: Palette): string[];
export function checkCharacter(
  character: string,
  frames: readonly (Pick<Pose, "name" | "low"> & { grid: Grid })[],
  palette: Palette,
): string[];
```

- `characterFrames(POSES, look, STANDS_AT)` is every picture of one character. It lays the skirt, the head, the hat and
  the thing in the hand over the body, in that order, and fills the slots with the look's colours. It throws when the
  look has no colour for a slot or no drawing for a thing that a pose names. With `empty`, the hands hold nothing.
- `posesOf` gives the poses in the same order as `characterFrames` gives the frames: the shared ones, then the look's
  own at work.
- `stack` lays grids over each other, the later ones on top. A `.` covers nothing, and what falls outside is cut off.
- The checks return a line for each problem, and an empty list when the art is right.

## Grids and frames

A **grid** is a picture as text: one string per row and one character per pixel. A character is a key of the palette,
or `.` where nothing is drawn.

A **frame** is a finished grid with a name and an anchor:

- The name is `<look>/<pose>`, such as `brief-builder/toward1`.
- Every frame of a character is 32x32. The anchor, `STANDS_AT`, is the pixel that stands on the floor point: 16,29.
- Everybody looks to the right. For the left, mirror the picture. The anchor is then 15,29.
- Standing, a figure is 26 to 30 pixels tall with its hat, and its lowest solid row is always 29. The rows under it
  hold the rest of the shadow, in the see-through colour `x`.

## Poses

A **pose** is the shared body, without a head, in one position. `head` says where the head goes, and `facing` which head
and hat it gets. A `low` pose sits or sleeps.

| Poses | What they show |
|---|---|
| `stand` | Standing |
| `toward1` to `toward4` | Walking to the lower right: contact, passing, contact, passing. A contact is one pixel lower |
| `away1` to `away4` | The same to the upper right, seen from behind |
| `asleep` | On the floor, the head down |
| `sit` | On a stool, three pixels lower. The stool is the consumer's: the grid has none |
| `mug1`, `mug2` | Lifts a mug, drinks |
| `page1`, `page2` | Reads a paper, turns its page |
| `work1`, `work2`, `work3` | The character's own gesture at work, at the end of its frames. Three characters have a third |

## Looks

A **look** is one character: colours for the body's slots, and what is drawn over the body. The slots are these letters
in the body's grids:

| Slot | Part | Left out |
|---|---|---|
| `1`, `2` | The top and its shade | |
| `3` | The trim down the front | |
| `D` | The band at the waist | as `3` |
| `4`, `5` | The sleeves and their shade | |
| `0` | A band on the sleeve | as `4` |
| `A`, `B` | The forearms and their shade | as `4` and `5` |
| `6`, `7` | The legs, the far one is `7` | |
| `8` | The shoes | |
| `9` | The hands | |

A look is named after an agent's type. `helper` stands for an agent of any other type.

| Look | How to tell it | At work |
|---|---|---|
| `brief-builder` | A hard hat, a work vest with grey bands | Hammers |
| `controller` | A headset, rolled sleeves, a baton | Raises the baton and brings it down |
| `brief-auditor` | A visor, a clipboard | Goes down the clipboard line by line, steps aside |
| `owner-steps` | A postal cap, a uniform, a list that reaches the floor | Reads the list, pulls it up |
| `screen-capturer` | A cap worn backwards, a camera | Takes a picture, with a flash |
| `design-director` | A beret, a scarf, a rolled plan | Unrolls the plan and points |
| `design-sketcher` | A bun with a pencil through it, a sketch pad | Draws, then measures with the pencil |
| `design-judge` | A long wig, a black robe, a score card | A hand on the chin, then holds up the card, which is blank |
| `design-critic` | A bald head with round glasses, a magnifying glass | Bends down with the glass before an eye, then nearer to the object |
| `comment-sicko` | Wild hair, a big eraser | Rubs to and fro, with a grin |
| `impeccable-asset-producer` | Round curls, an apron, a palette | Paints up and down |
| `impeccable-documenter` | A straw bob, a cardigan, a thick book | Writes in the open book |
| `impeccable-finish-reviewer` | A tailcoat, white gloves, a feather duster | Dusts, then runs a finger along |
| `impeccable-manual-edit-applier` | Parted hair, a moustache, a fountain pen | Takes aim, makes one small mark |
| `helper` | Hair that stands up a little, a grey jumper, empty hands | A hand on the chin, then bends closer |

## The palette

`PALETTE` holds 32 colours, each with a day and a night value (`#rrggbb`, or `#rrggbbaa` for the shadow). It includes
colours that only rooms use, such as walls and floors, so that a consumer's scene and its people come from one table.

- **32 colours at most.** `checkPalette` refuses the 33rd.
- **A strong colour only where something glows.** On the screens that show these people a strong red, amber or green
  means a status. `checkPalette` refuses one whose strongest and weakest channels are more than 0.34 apart (of 1),
  unless the colour is marked `lit`. The weakest status colour of those screens is at 0.35, and the skin is at 0.29.
  Blues and purples are free.
- Two keys may share a day value. `o`, `O` and `e` are a floor and a wall that differ only at night, under a lamp.

## Adding a look

1. Draw it in `src/cast/<name>.ts` as a `Look`. `headOf(skin, shade, hair)` from `heads.ts` gives the head, which is
   13x11. The hat and the skirt are placed from the head's upper left pixel, and `carries` from the hand's left pixel.
   The outline has to tell the character from the others before its colours do.
2. Give it two or three poses at work, named `work1` to `work3`. `working.ts` has bodies for the usual gestures. A thing
   in the hand is drawn with the hand that holds it, under `hand`.
3. Add it to `CAST`. A consumer's sheet may follow the order, so a look that moves changes files there.
4. Run the tests. The checks name a lone pixel, a colour that isn't in the palette, and a figure off its floor row or of
   another height than when it stands. `frames.json` holds the sha256 of every frame's rows, joined by line breaks, and
   its test fails with the new ones. Look at the pictures, then copy the hashes in.
5. Give the library a new minor version and add the look to the table above.

A changed hash of a frame that is already there means that every consumer's picture changes. Say so in the changelog.

## Using it

A canvas in a page:

```ts
import { BUILDER, PALETTE, POSES, STANDS_AT, characterFrames, type Frame, type Point } from "../vendor/sprites/sprites.js";

const frames = new Map(characterFrames(POSES, BUILDER, STANDS_AT).map((frame) => [frame.name, frame]));

function paint(canvas: CanvasRenderingContext2D, { grid, anchor }: Frame, floor: Point, time: "day" | "night"): void {
  grid.forEach((row, y) => {
    [...row].forEach((key, x) => {
      const colour = PALETTE[key];
      if (!colour) return;
      canvas.fillStyle = colour[time];
      canvas.fillRect(floor[0] - anchor[0] + x, floor[1] - anchor[1] + y, 1, 1);
    });
  });
}
```

A script that bakes a sheet runs the checks first, so a wrong pixel never reaches a page:

```js
const problems = [
  ...checkPalette(PALETTE),
  ...CAST.flatMap((look) => {
    const figures = characterFrames(POSES, look, STANDS_AT, { empty: true });
    const measured = posesOf(POSES, look).map((pose, i) => ({ ...pose, grid: figures[i].grid }));
    return [
      ...characterFrames(POSES, look, STANDS_AT).flatMap((frame) => checkFrame(frame, PALETTE)),
      ...checkCharacter(look.name, measured, PALETTE),
    ];
  }),
];
```

## Not in the library

These stay with each consumer: making a PNG or painting a canvas, the rooms and the objects in them, how long a picture
stays, where a figure walks, and what an agent's state looks like.
