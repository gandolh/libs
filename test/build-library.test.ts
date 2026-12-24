import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { buildLibrary } from "../scripts/build-library.mjs";
import { REPO, librariesRoot, scratchFolder } from "./scratch.js";

const run = promisify(execFile);
const BANNER = [
  "// example 1.2.3, built from the libraries repository (packages/example/).",
  "// MIT licensed; see LICENSE beside this file. Do not edit a vendored copy: vendor a newer build over it.",
];

const imports = (code: string) =>
  [...code.matchAll(/^\s*(?:import|export)[^'"]*from\s+['"]([^'"]+)['"]/gm)].map((match) => match[1]);

let scratch: string;
let example: string;

beforeAll(async () => {
  scratch = await scratchFolder("build");
  example = join(await librariesRoot(scratch), "packages", "example");
  await buildLibrary(example);
}, 60_000);

afterAll(async () => {
  await rm(scratch, { recursive: true, force: true });
});

const read = (name: string) => readFile(join(example, "dist", name), "utf8");

describe("buildLibrary", () => {
  it("writes an ES module and a .d.ts for each entry", async () => {
    expect((await readdir(join(example, "dist"))).sort()).toEqual([
      "example-server.d.ts",
      "example-server.js",
      "example.d.ts",
      "example.js",
    ]);
  });

  it("keeps React and its subpaths as imports and bundles the package's own modules", async () => {
    const browser = await read("example.js");
    expect(imports(browser)).toEqual(["react", "react/jsx-runtime"]);
    expect(browser).toContain("function clamp(");
    expect(browser).not.toContain("node:");
  });

  it("keeps node: modules as imports in the server bundle", async () => {
    const server = await read("example-server.js");
    expect(imports(server)).toEqual(["node:path"]);
    expect(server).not.toContain("react");
  });

  it("writes self-contained declarations that import only the peers", async () => {
    const browser = await read("example.d.ts");
    expect(imports(browser)).toEqual(["react"]);
    expect(browser).toContain("declare function useCounter(start: number): [number, () => void];");
    expect(imports(await read("example-server.d.ts"))).toEqual([]);
  });

  it("opens every file with the two-line banner, which carries no URL", async () => {
    for (const name of ["example.js", "example.d.ts", "example-server.js", "example-server.d.ts"]) {
      const text = await read(name);
      expect(text.split("\n").slice(0, 2), name).toEqual(BANNER);
      expect(text, name).not.toMatch(/:\/\/|github|\/home\//);
    }
  });

  it("builds into the folder it is given, and leaves dist as it was", async () => {
    const before = await readdir(join(example, "dist"));
    await writeFile(join(example, "dist", "kept.txt"), "an earlier build");
    const out = join(scratch, "elsewhere");
    const { files } = await buildLibrary(example, out);

    expect(files).toEqual(
      ["example.js", "example.d.ts", "example-server.js", "example-server.d.ts"].map((name) => join(out, name)),
    );
    expect(await readFile(join(out, "example.js"), "utf8")).toBe(await read("example.js"));
    expect((await readdir(join(example, "dist"))).sort()).toEqual([...before, "kept.txt"].sort());
  }, 60_000);

  it("fails on any rollup warning and leaves no build behind", async () => {
    await writeFile(
      join(example, "src", "server.ts"),
      'import pad from "not-installed-anywhere";\n\nexport const padded: string = pad("7", 3);\n',
    );
    await expect(buildLibrary(example)).rejects.toThrow(/warning fails the build[\s\S]*UNRESOLVED_IMPORT/);
    expect(existsSync(join(example, "dist"))).toBe(false);
  }, 60_000);

  it("fails on a warning rollup gives while writing, such as an empty bundle", async () => {
    await writeFile(join(example, "src", "server.ts"), "export type Row = { id: string };\n");
    await expect(buildLibrary(example)).rejects.toThrow(
      /example-server\.js, and a warning fails the build[\s\S]*EMPTY_BUNDLE/,
    );
    expect(existsSync(join(example, "dist"))).toBe(false);
  }, 60_000);

  it("refuses a library field whose out names don't follow the package name", async () => {
    const file = join(example, "package.json");
    const manifest = await readFile(file, "utf8");
    await writeFile(file, manifest.replace('"out": "example-server"', '"out": "server"'));
    await expect(buildLibrary(example)).rejects.toThrow('"library.entries[1]".out must be "example-<part>"');
  });
});

describe("the build command", () => {
  it("exits 2 without a library and 1 for a library that doesn't exist", async () => {
    const script = join(REPO, "scripts", "build-library.mjs");
    await expect(run(process.execPath, [script], { cwd: REPO })).rejects.toMatchObject({ code: 2 });
    await expect(run(process.execPath, [script, "no-such-library"], { cwd: REPO })).rejects.toMatchObject({
      code: 1,
      stderr: expect.stringContaining("no library named no-such-library"),
    });
  });
});
