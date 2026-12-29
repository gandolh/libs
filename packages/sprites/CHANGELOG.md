# sprites changelog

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
