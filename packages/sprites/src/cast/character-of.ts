import type { Look } from "../types.js";
import { HELPER } from "./helper.js";
import { CAST } from "./index.js";

/** The look for an agent's type: its own where the cast has it, the researcher for `Explore`, the helper for the rest. */
export function characterOf(type: string): Look {
  const name = type === "Explore" ? "researcher" : type;
  return CAST.find((look) => look.name === name) ?? HELPER;
}
