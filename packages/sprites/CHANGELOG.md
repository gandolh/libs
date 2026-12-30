# sprites changelog

## 1.2.0 (2026-12-30)

Every character now has scenes of its trade, and two characters are new. No app changes its code. The 275 pictures that
`characterFrames` gave in 1.1.0 are the same. Of the scenes' pictures two changed, those of `swatch`.

- **`brief-writer` and `code-finder` are new,** with the 15 pictures everybody has, a gesture and two scenes each. They
  stand at the end of `CAST`, so a sheet made from `CAST` gets two more rows. `characterOf` gives them for their names,
  which got the helper before.
- **Twenty-six scenes for the thirteen characters that had none,** two each:
  - `brief-builder`: `measure`, `nod`
  - `controller`: `talk`, `watch`
  - `brief-auditor`: `compare`, `drum`
  - `owner-steps`: `count`, `roll`
  - `screen-capturer`: `focus`, `lens`
  - `design-director`: `match`, `appraise`
  - `design-judge`: `weigh`, `turn`
  - `design-critic`: `photos`, `note`
  - `comment-sicko`: `blow`, `sweep`
  - `impeccable-asset-producer`: `mix`, `cut`
  - `impeccable-documenter`: `tape`, `blot`
  - `impeccable-finish-reviewer`: `inspect`, `straighten`
  - `impeccable-manual-edit-applier`: `dip`, `dry`
- **Four for the two new ones:** `proof` and `crumple`, `trace` and `flag`.
- **The sketcher's `swatch` is drawn again:** a palette in the hand, beside the easel, where a fan of colours was held
  against the canvas. Its name, the names of its pictures and its times are the same.

`sceneFrames` gives 185 pictures for the whole cast, 110 before. All the new ones are 32 pixels wide. The palette still
has 32 colours. The bundle grew from 84 KB to 125 (22 KB gzipped), all of it grids.

## 1.1.0 (2026-12-29)

Scenes: what a character does, as a few pictures with their times. No app changes its code, and none of the 258 pictures
of 1.0.0 changed.

- **`repertoireOf(look)`** gives a character's scenes and **`sceneFrames(look, STANDS_AT)`** the pictures for them. The
  types are `Scene`, `Step` and `Repertoire`.
- **Everybody has `gesture`, `think`, `ask` and `cheer`.** `gesture` is the work of 1.0.0, now with its times. The other
  three are new.
- **Three characters have scenes of their trade:** the sketcher `paint` and `swatch`, the researcher `draw`, `erase` and
  `ponder`, the helper `tap` and `scratch`.
- **`researcher` is new** and stands at the end of `CAST`, so a sheet made from `CAST` gets one more row.
- **`characterOf(type)`** gives the look for an agent's type, and **`Activity`** is one list of states for every screen.
- `Look` has two more optional fields, `scenes` and `scenePoses`. `Facing` has a fourth value, `up`, which only the
  scenes use. A `Look` may have a head and a hat for it.

The researcher's `draw`, `erase` and `ponder` are 44 pixels wide. The others are 32. The extra columns are on the right,
so the floor point is at 16,29 in all of them, and in a mirrored one at 27,29. A consumer that cuts its sheet into
columns of 32 has to read the width of each picture.

## 1.0.0 (2026-12-29)

The first version: the people of brief-board's Rooms page as they are drawn there, with the palette, `stack`,
`characterFrames`, `posesOf` and the three checks, as the README describes. No picture changed on the way: a test holds
the sha256 of each of the 258 frames.

Switching brief-board, which has these files as its own: vendor the library, import the names from the copy, and delete
the body, the walks, the heads, the looks, the palette, the checks and the people's half of `compose.ts`. `Drawing` and
`allFrames` stay there, because they know a room. `BUILDER` and `CAPTURER` are exported for its sample script and its
pose test, which import those two looks by name. The baked sheets must come out the same to the byte.
