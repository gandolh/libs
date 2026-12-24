import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, stat, utimes, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { vendor, vendorReadme } from "../scripts/vendor.mjs";
import { REPO, librariesRoot, scratchFolder } from "./scratch.js";

const run = promisify(execFile);
const SCRIPT = join(REPO, "scripts", "vendor.mjs");
const WARD = {
  LICENSE: "MIT License\n\nWard's own licence.\n",
  "README.md": "# ward-auth 9.9.9 (vendored)\n\nWard's own README.\n",
  "ward-auth-react.d.ts": "export declare const hooks: number;\n",
  "ward-auth-react.js": "export const hooks = 1;\n",
  "ward-auth.d.ts": "export declare const server: number;\n",
  "ward-auth.js": "export const server = 1;\n",
};

const EXAMPLE_README = `# example 1.2.3 (vendored)

This directory is a built copy of example, from the libraries repository. It is generated: do not edit these
files. To upgrade, vendor a newer build over this one, then follow the upgrade notes.

- **Version:** 1.2.3
- **Source:** the \`libraries\` repository, folder \`packages/example/\`
- **Upgrade notes:** \`packages/example/CHANGELOG.md\` in the same repository
- **Vendored with:** \`npm run vendor -- example wicket/web\` in the libraries repository

| File | What it is |
|---|---|
| \`example.js\` | Browser bundle: a counter hook and a badge |
| \`example.d.ts\` | Its types |
| \`example-server.js\` | Server bundle: where a data file lives |
| \`example-server.d.ts\` | Its types |
| \`LICENSE\` | MIT |

**The app provides:** React 18 or newer.

Import the bundles by relative path. Nothing here needs installing.
`;

let scratch: string;
let root: string;
let projects: string;

async function checkout(...path: string[]): Promise<string> {
  const dir = join(projects, ...path);
  await mkdir(join(dir, ".git"), { recursive: true });
  return dir;
}

beforeAll(async () => {
  scratch = await scratchFolder("vendor");
  root = await librariesRoot(scratch);
  await mkdir(join(root, "ward"));
  for (const [name, text] of Object.entries(WARD)) await writeFile(join(root, "ward", name), text);
  projects = join(scratch, "projects");
  await mkdir(join(await checkout("wicket"), "web"));
  await mkdir(join(await checkout("apps", "lantern"), "web"));
  await checkout("apps", "twin");
  await checkout("games", "twin");
});

afterAll(async () => {
  await rm(scratch, { recursive: true, force: true });
});

describe("vendor", () => {
  it("writes the bundles, the licence and the README into <consumer>/<folder>/vendor/<library>", async () => {
    const { where, files } = await vendor({ library: "example", consumer: "wicket/web", root, projects });
    const copy = join(projects, "wicket", "web", "vendor", "example");

    expect(where).toBe("wicket/web/vendor/example");
    expect(files).toEqual(
      ["LICENSE", "README.md", "example-server.d.ts", "example-server.js", "example.d.ts", "example.js"].map((name) =>
        join(copy, name),
      ),
    );
    expect((await readdir(copy)).sort()).toEqual(files.map((file) => file.slice(copy.length + 1)));
    expect(await readFile(join(copy, "README.md"), "utf8")).toBe(EXAMPLE_README);
    expect(await readFile(join(copy, "LICENSE"), "utf8")).toBe(await readFile(join(REPO, "LICENSE"), "utf8"));
    expect(await readFile(join(copy, "example.js"), "utf8")).toMatch(/^\/\/ example 1\.2\.3, built from/);
  }, 60_000);

  it("finds a checkout one group folder down, and takes its root when no folder is given", async () => {
    const { target } = await vendor({ library: "example", consumer: "lantern", root, projects });

    expect(target).toBe(join(projects, "apps", "lantern", "vendor", "example"));
    expect(await readFile(join(target, "README.md"), "utf8")).toContain("`npm run vendor -- example lantern`");
  }, 60_000);

  it("vendors over a copy, and refuses a target that holds any other file", async () => {
    const copy = join(projects, "wicket", "web", "vendor", "example");
    await vendor({ library: "example", consumer: "wicket/web", root, projects });
    await writeFile(join(copy, "notes.txt"), "an app's own file");
    await mkdir(join(copy, "old"));

    await expect(vendor({ library: "example", consumer: "wicket/web", root, projects })).rejects.toThrow(
      "refusing to vendor into wicket/web/vendor/example: it holds files that are not part of a copy (notes.txt, old)",
    );
  }, 60_000);

  it("refuses a folder the checkout doesn't have", async () => {
    await expect(vendor({ library: "example", consumer: "wicket/server", root, projects })).rejects.toThrow(
      "the wicket checkout has no folder server",
    );
    expect(existsSync(join(projects, "wicket", "server"))).toBe(false);
  });

  it("says when no checkout has the name, or two do", async () => {
    await expect(vendor({ library: "example", consumer: "nowhere", root, projects })).rejects.toThrow(
      `no nowhere checkout in ${projects}, directly or one group folder down`,
    );
    await expect(vendor({ library: "example", consumer: "twin", root, projects })).rejects.toThrow(
      `more than one twin checkout: ${join(projects, "apps", "twin")}, ${join(projects, "games", "twin")}`,
    );
  });

  it("names the libraries when asked for one that doesn't exist", async () => {
    await expect(vendor({ library: "missing", consumer: "wicket", root, projects })).rejects.toThrow(
      "no library named missing: the libraries are ward, example",
    );
  });

  it("copies ward's files as they are, its own README included", async () => {
    const { target } = await vendor({ library: "ward", consumer: "lantern/web", root, projects });

    expect(target).toBe(join(projects, "apps", "lantern", "web", "vendor", "ward"));

    expect((await readdir(target)).sort()).toEqual(Object.keys(WARD).sort());
    for (const [name, text] of Object.entries(WARD)) expect(await readFile(join(target, name), "utf8")).toBe(text);

    await writeFile(join(target, "local.ts"), "export {};\n");
    await expect(vendor({ library: "ward", consumer: "lantern/web", root, projects })).rejects.toThrow("(local.ts)");
  });
});

describe("vendoring over a copy", () => {
  const LONG_AGO = new Date("2020-01-01T00:00:00Z");
  const CLAMP = "export function clamp(value: number, most: number): number {\n  return Math.min(value, most);\n}\n";
  let made = 0;
  let home: string;
  let own: string;
  let copy: string;
  let temporary: string;

  const again = () => vendor({ library: "example", consumer: "over", root: own, projects: join(home, "projects") });
  const source = (name: string) => join(own, "packages", "example", name);

  async function release(version: string): Promise<void> {
    const manifest = await readFile(source("package.json"), "utf8");
    await writeFile(source("package.json"), manifest.replace('"version": "1.2.3"', `"version": "${version}"`));
  }

  async function contents(dir: string): Promise<Record<string, { text: string; written: number }>> {
    const files: Record<string, { text: string; written: number }> = {};
    for (const name of (await readdir(dir)).sort()) {
      files[name] = {
        text: await readFile(join(dir, name), "utf8"),
        written: (await stat(join(dir, name))).mtimeMs,
      };
    }
    return files;
  }

  beforeEach(async () => {
    made += 1;
    home = join(scratch, `over-${made}`);
    temporary = join(home, "tmp");
    await mkdir(temporary, { recursive: true });
    own = await librariesRoot(home);
    await writeFile(source("src/clamp.ts"), CLAMP);
    await mkdir(join(home, "projects", "over", ".git"), { recursive: true });
    vi.stubEnv("TMPDIR", temporary);
    copy = (await again()).target;
    for (const name of await readdir(copy)) await utimes(join(copy, name), LONG_AGO, LONG_AGO);
  }, 60_000);

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("writes nothing for the same build", async () => {
    const before = await contents(copy);
    expect((await again()).files).toEqual([]);
    expect(await contents(copy)).toEqual(before);
    expect(before["example.js"]?.written).toBe(LONG_AGO.getTime());
  }, 60_000);

  it("refuses other code under the version the copy says, names the bundles and writes nothing", async () => {
    await writeFile(source("src/clamp.ts"), CLAMP.replace("Math.min", "Math.max"));
    const before = await contents(copy);
    await expect(again()).rejects.toThrow(
      "refusing to vendor into over/vendor/example: the copy says example 1.2.3, and so does this build, but the code " +
        "is not the same (example.js). Either the copy was edited, or the library changed without a new version. " +
        "Give the library a new version, or delete over/vendor/example and vendor again.",
    );
    expect(await contents(copy)).toEqual(before);
  }, 60_000);

  it("refuses to write over an edited copy, and takes it once its folder is deleted", async () => {
    const built = await readFile(join(copy, "example-server.d.ts"), "utf8");
    await writeFile(join(copy, "example-server.d.ts"), `${built}export type Mine = string;\n`);
    const before = await contents(copy);
    await expect(again()).rejects.toThrow("the code is not the same (example-server.d.ts).");
    expect(await contents(copy)).toEqual(before);

    await rm(copy, { recursive: true });
    expect((await again()).files).toHaveLength(6);
    expect(await readFile(join(copy, "example-server.d.ts"), "utf8")).toBe(built);
  }, 60_000);

  it("refuses a copy that lacks one of its bundles", async () => {
    await rm(join(copy, "example-server.js"));
    await expect(again()).rejects.toThrow("the code is not the same (example-server.js).");
    expect(await readdir(copy)).not.toContain("example-server.js");
  }, 60_000);

  it("writes a new version over an old one", async () => {
    await writeFile(source("src/clamp.ts"), CLAMP.replace("Math.min", "Math.max"));
    await release("1.2.4");
    await again();
    const after = await contents(copy);
    expect(after["README.md"]?.text).toMatch(/^# example 1\.2\.4 \(vendored\)\n/);
    expect(after["example.js"]?.text).toMatch(/^\/\/ example 1\.2\.4, built from[\s\S]*Math\.max/);
  }, 60_000);

  it("leaves the copy as it was when the build fails, and makes no folder in an app that had none", async () => {
    await release("1.2.4");
    await writeFile(
      source("src/server.ts"),
      'import pad from "not-installed-anywhere";\n\nexport const padded = pad;\n',
    );
    const before = await contents(copy);
    await expect(again()).rejects.toThrow("UNRESOLVED_IMPORT");
    expect(await contents(copy)).toEqual(before);

    await mkdir(join(home, "projects", "fresh", ".git"), { recursive: true });
    await expect(
      vendor({ library: "example", consumer: "fresh", root: own, projects: join(home, "projects") }),
    ).rejects.toThrow("UNRESOLVED_IMPORT");
    expect(await readdir(join(home, "projects", "fresh"))).toEqual([".git"]);
  }, 60_000);

  it("never touches the library's own dist, and leaves nothing in the temporary folder", async () => {
    await mkdir(source("dist"), { recursive: true });
    await writeFile(source("dist/example.js"), "an earlier build\n");
    await release("1.2.4");
    await again();
    await writeFile(source("src/server.ts"), "export type Row = { id: string };\n");
    await expect(again()).rejects.toThrow("EMPTY_BUNDLE");

    expect(await readdir(source("dist"))).toEqual(["example.js"]);
    expect(await readFile(source("dist/example.js"), "utf8")).toBe("an earlier build\n");
    expect(await readdir(temporary)).toEqual([]);
  }, 60_000);
});

describe("vendorReadme", () => {
  it("leaves out the provides line when the app provides nothing", () => {
    const readme = vendorReadme(
      {
        name: "tiny",
        version: "0.1.0",
        entries: [{ out: "tiny", describe: "Browser bundle: one function" }],
        provides: [],
      },
      "satchel/web",
    );

    expect(readme).not.toContain("The app provides");
    expect(readme).toContain("| `LICENSE` | MIT |\n\nImport the bundles by relative path.");
  });
});

describe("the vendor command", () => {
  it("vendors the repository's ward/ byte for byte and prints each file written", async () => {
    const consumer = await checkout("platform", "gate");
    await mkdir(join(consumer, "server"));
    const { stdout } = await run(process.execPath, [SCRIPT, "ward", "gate/server"], {
      cwd: REPO,
      env: { ...process.env, PROJECTS_DIR: projects },
    });
    const names = (await readdir(join(REPO, "ward"))).sort();
    const copy = join(consumer, "server", "vendor", "ward");

    expect(names).toHaveLength(6);
    expect((await readdir(copy)).sort()).toEqual(names);
    for (const name of names)
      expect(await readFile(join(copy, name))).toEqual(await readFile(join(REPO, "ward", name)));
    expect(stdout.trim().split("\n")).toEqual(names.map((name) => `wrote gate/server/vendor/ward/${name}`));
  });

  it("exits 2 on a usage mistake and 1 on a library that doesn't exist", async () => {
    await expect(run(process.execPath, [SCRIPT, "example"], { cwd: REPO })).rejects.toMatchObject({ code: 2 });
    await expect(
      run(process.execPath, [SCRIPT, "missing", "wicket"], {
        cwd: REPO,
        env: { ...process.env, PROJECTS_DIR: projects },
      }),
    ).rejects.toMatchObject({ code: 1, stderr: expect.stringContaining("no library named missing") });
  });
});
