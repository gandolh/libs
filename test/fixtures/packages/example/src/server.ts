import { join } from "node:path";

export function dataFile(root: string, name: string): string {
  return join(root, "data", `${name}.json`);
}
