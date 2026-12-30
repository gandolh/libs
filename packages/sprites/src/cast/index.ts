import { BUILDER } from "../builder.js";
import type { Look } from "../types.js";
import { APPLIER } from "./applier.js";
import { AUDITOR } from "./auditor.js";
import { CAPTURER } from "./capturer.js";
import { CONTROLLER } from "./controller.js";
import { CRITIC } from "./critic.js";
import { DIRECTOR } from "./director.js";
import { DOCUMENTER } from "./documenter.js";
import { FINDER } from "./finder.js";
import { HELPER } from "./helper.js";
import { JUDGE } from "./judge.js";
import { OWNER_STEPS } from "./owner-steps.js";
import { PRODUCER } from "./producer.js";
import { RESEARCHER } from "./researcher.js";
import { REVIEWER } from "./reviewer.js";
import { SICKO } from "./sicko.js";
import { SKETCHER } from "./sketcher.js";
import { WRITER } from "./writer.js";

/** Every character, in an order that a consumer's sheet may follow. The helper stands for an agent of any other type. */
export const CAST: readonly Look[] = [
  BUILDER,
  CONTROLLER,
  AUDITOR,
  OWNER_STEPS,
  CAPTURER,
  DIRECTOR,
  SKETCHER,
  JUDGE,
  CRITIC,
  SICKO,
  PRODUCER,
  DOCUMENTER,
  REVIEWER,
  APPLIER,
  HELPER,
  RESEARCHER,
  WRITER,
  FINDER,
];
