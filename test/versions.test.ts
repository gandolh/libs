import { execFile } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { promisify } from "node:util";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { listVersions } from "../scripts/versions.mjs";
import { REPO, scratchFolder } from "./scratch.js";

const run = promisify(execFile);

let scratch: string;
let projects: string;

async function file(path: string, text: string): Promise<void> {
  await mkdir(dirname(join(projects, path)), { recursive: true });
  await writeFile(join(projects, path), text);
}

beforeAll(async () => {
  scratch = await scratchFolder("versions");
  projects = join(scratch, "projects");
  await mkdir(join(projects, "alpha", ".git"), { recursive: true });
  await file("alpha/vendor/ward/README.md", "# ward-auth 1.1.0 (vendored)\n\nThe copy.\n");
  await file("alpha/vendor/house-style/README.md", "# house-style 1.6.0 (vendored)\n");
  await file("alpha/web/vendor/theme/README.md", "# theme 1.0.0 (vendored)\n");
  await file("alpha/web/vendor/ward/README.md", "# ward-auth 1.2.0 (vendored)\r\n");
  await file("alpha/a/b/c/vendor/ward/README.md", "# ward-auth 1.0.0 (vendored)\n");
  await file("alpha/a/b/c/d/vendor/ward/README.md", "# ward-auth 0.1.0 (vendored)\n");
  await file("alpha/vendor/notes/README.md", "# Notes\n");
  await file("alpha/vendor/smithay/LICENSE", "MIT\n");
  await file("alpha/node_modules/pkg/vendor/ward/README.md", "# ward-auth 0.2.0 (vendored)\n");
  await file("alpha/dist/vendor/ward/README.md", "# ward-auth 0.3.0 (vendored)\n");
  await file("alpha/.cache/vendor/ward/README.md", "# ward-auth 0.5.0 (vendored)\n");
  await mkdir(join(projects, "apps", "beta", ".git"), { recursive: true });
  await file("apps/beta/backend/app/vendor/ward/README.md", "# ward-auth 0.4.0 (vendored)\n");
  await mkdir(join(projects, ".tmp", "gamma", ".git"), { recursive: true });
  await file(".tmp/gamma/vendor/ward/README.md", "# ward-auth 0.6.0 (vendored)\n");
  await file("notes/plain/vendor/ward/README.md", "# ward-auth 0.7.0 (vendored)\n");
});

afterAll(async () => {
  await rm(scratch, { recursive: true, force: true });
});

describe("listVersions", () => {
  it("lists every vendored copy in the checkouts, sorted, with its name and version", () => {
    expect(listVersions({ projects })).toEqual([
      "alpha/a/b/c/vendor/ward: ward-auth 1.0.0",
      "alpha/vendor/house-style: house-style 1.6.0",
      "alpha/vendor/ward: ward-auth 1.1.0",
      "alpha/web/vendor/theme: theme 1.0.0",
      "alpha/web/vendor/ward: ward-auth 1.2.0",
      "beta/backend/app/vendor/ward: ward-auth 0.4.0",
    ]);
  });

  it("filters on the copy's folder name, not the name in its heading", () => {
    expect(listVersions({ projects, library: "ward" })).toEqual([
      "alpha/a/b/c/vendor/ward: ward-auth 1.0.0",
      "alpha/vendor/ward: ward-auth 1.1.0",
      "alpha/web/vendor/ward: ward-auth 1.2.0",
      "beta/backend/app/vendor/ward: ward-auth 0.4.0",
    ]);
    expect(listVersions({ projects, library: "ward-auth" })).toEqual([]);
  });

  it("says so when the projects folder doesn't exist", () => {
    expect(() => listVersions({ projects: join(scratch, "nowhere") })).toThrow("no projects folder at");
  });
});

describe("the versions command", () => {
  it("prints the lines for one library and writes nothing", async () => {
    const { stdout } = await run(process.execPath, [join(REPO, "scripts", "versions.mjs"), "theme"], {
      cwd: REPO,
      env: { ...process.env, PROJECTS_DIR: projects },
    });

    expect(stdout).toBe("alpha/web/vendor/theme: theme 1.0.0\n");
  });

  it("exits 2 on a usage mistake", async () => {
    await expect(run(process.execPath, [join(REPO, "scripts", "versions.mjs"), "a", "b"])).rejects.toMatchObject({
      code: 2,
    });
  });
});
