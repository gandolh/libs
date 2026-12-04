import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { listCheckouts, projectsDir } from "./checkouts.mjs";

const DEEPEST_VENDOR = 4;
const SKIPPED = new Set(["node_modules", "dist", "vendor"]);
const HEADING = /^# (\S+) (\S+) \(vendored\)$/;

function heading(file) {
  if (!existsSync(file)) return null;
  const first = readFileSync(file, "utf8").split("\n", 1)[0] ?? "";
  const match = HEADING.exec(first.trimEnd());
  return match ? { name: match[1], version: match[2] } : null;
}

function subfolders(dir) {
  try {
    return readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
  } catch {
    return [];
  }
}

function copiesIn(checkout, library) {
  const found = [];
  const walk = (dir, depth) => {
    const names = subfolders(dir);
    if (names.includes("vendor")) {
      for (const folder of subfolders(join(dir, "vendor"))) {
        if (library !== "" && folder !== library) continue;
        const copy = join(dir, "vendor", folder);
        const read = heading(join(copy, "README.md"));
        if (read !== null) found.push({ path: relative(checkout, copy).split(sep).join("/"), ...read });
      }
    }
    if (depth + 1 >= DEEPEST_VENDOR) return;
    for (const name of names) {
      if (!name.startsWith(".") && !SKIPPED.has(name)) walk(join(dir, name), depth + 1);
    }
  };
  walk(checkout, 0);
  return found;
}

export function listVersions({ projects = projectsDir(), library = "" } = {}) {
  if (!existsSync(projects)) throw new Error(`no projects folder at ${projects}: set PROJECTS_DIR`);
  const lines = [];
  for (const checkout of listCheckouts(projects)) {
    for (const copy of copiesIn(checkout.dir, library)) {
      lines.push(`${checkout.name}/${copy.path}: ${copy.name} ${copy.version}`);
    }
  }
  return lines.sort();
}

const USAGE = "usage: npm run versions [-- <library>]";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length > 1 || args.some((arg) => arg.startsWith("-"))) {
    console.error(USAGE);
    process.exitCode = 2;
  } else {
    try {
      const lines = listVersions({ library: args[0] });
      if (lines.length === 0) console.log(`versions: no vendored copy${args[0] ? ` of ${args[0]}` : ""} found`);
      for (const line of lines) console.log(line);
    } catch (error) {
      console.error(`versions: ${error instanceof Error ? error.message : String(error)}`);
      process.exitCode = 1;
    }
  }
}
