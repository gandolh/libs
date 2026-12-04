import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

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
