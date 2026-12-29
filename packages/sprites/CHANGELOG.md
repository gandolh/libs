# sprites changelog

## 1.0.0 (2026-12-29)

The first version: the people of brief-board's Rooms page as they are drawn there, with the palette, `stack`,
`characterFrames`, `posesOf` and the three checks, as the README describes. No picture changed on the way: a test holds
the sha256 of each of the 258 frames.

Switching brief-board, which has these files as its own: vendor the library, import the names from the copy, and delete
the body, the walks, the heads, the looks, the palette, the checks and the people's half of `compose.ts`. `Drawing` and
`allFrames` stay there, because they know a room. `BUILDER` and `CAPTURER` are exported for its sample script and its
pose test, which import those two looks by name. The baked sheets must come out the same to the byte.
