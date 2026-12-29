import { characterFrames } from "./compose.js";
import { SCENE_POSES, SHARED_SCENES } from "./scenes.js";
import type { Frame, Look, Point, Repertoire } from "./types.js";

/** Everything a character has to play: its gesture, the scenes of its trade, then `think`, `ask` and `cheer`. */
export function repertoireOf({ scenes = [] }: Pick<Look, "scenes">): Repertoire {
  return [...scenes, ...SHARED_SCENES];
}

/**
 * The pictures of a character's scenes, those that everybody has first. The gesture's are not among them: they are at the
 * end of `characterFrames`. A picture may be wider than 32, to the right. The floor point is where it is in the others.
 */
export function sceneFrames(look: Look, anchor: Point, options?: { empty?: boolean }): Frame[] {
  return characterFrames(SCENE_POSES, { ...look, work: look.scenePoses }, anchor, options);
}
