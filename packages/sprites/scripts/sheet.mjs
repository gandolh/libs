import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { buildLibrary } from "../../../scripts/build-library.mjs";

const PACKAGE = join(dirname(fileURLToPath(import.meta.url)), "..");
const REST_MS = 1000;
const SCALES = [3, 6];
const TIMES = ["day", "night"];

async function loadSprites() {
  const folder = await mkdtemp(join(tmpdir(), "sprites-sheet-"));
  try {
    const { version } = await buildLibrary(PACKAGE, folder);
    return { version, sprites: await import(pathToFileURL(join(folder, "sprites.js")).href) };
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}

function charactersOf({ CAST, POSES, STANDS_AT, characterFrames, repertoireOf, sceneFrames }) {
  const characters = CAST.map((look) => {
    const drawn = [...characterFrames(POSES, look, STANDS_AT), ...sceneFrames(look, STANDS_AT)];
    const grids = new Map(drawn.map(({ name, grid }) => [name.slice(look.name.length + 1), grid]));
    const scenes = repertoireOf(look).map(({ name, steps }) => {
      const rests = steps.some(([pose]) => pose === "stand");
      const played = rests ? steps : [...steps, ["stand", REST_MS]];
      return { name, steps: played.map(([pose, ms]) => ({ ms, grid: grids.get(pose) })) };
    });
    return { name: look.name, scenes };
  });
  return characters.toSorted((a, b) => b.scenes.length - a.scenes.length);
}

async function pageOf({ version, sprites }) {
  const data = { palette: sprites.PALETTE, characters: charactersOf(sprites), scales: SCALES, times: TIMES };
  const template = await readFile(join(PACKAGE, "scripts", "sheet.html"), "utf8");
  return template.replaceAll("__VERSION__", version).replace("__DATA__", () => JSON.stringify(data));
}

const [from, folder, ...rest] = process.argv.slice(2);
if (from === undefined || folder === undefined || rest.length > 0) {
  process.stderr.write("usage: npm run sheet -w @libraries/sprites -- <folder>\n");
  process.exitCode = 2;
} else {
  const target = resolve(from, folder);
  await mkdir(target, { recursive: true });
  const file = join(target, "sprites.html");
  await writeFile(file, await pageOf(await loadSprites()));
  process.stdout.write(`wrote ${file}\n`);
}
