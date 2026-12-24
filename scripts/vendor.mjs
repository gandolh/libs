import { existsSync, statSync } from "node:fs";
import { copyFile, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

import { LIBRARIES_ROOT, buildLibrary, libraryNames, readLibrary } from "./build-library.mjs";
import { findCheckout, projectsDir } from "./checkouts.mjs";

const vendoredHeading = ({ name, version }) => `# ${name} ${version} (vendored)`;

export function vendorReadme(manifest, consumer = "<consumer>") {
  const { name, version, entries, provides } = manifest;
  const rows = entries.flatMap(({ out, describe }) => [
    `| \`${out}.js\` | ${describe} |`,
    `| \`${out}.d.ts\` | Its types |`,
  ]);
  const provided = provides.length > 0 ? `\n**The app provides:** ${provides.join("; ")}.\n` : "";
  return `${vendoredHeading(manifest)}

This directory is a built copy of ${name}, from the libraries repository. It is generated: do not edit these
files. To upgrade, vendor a newer build over this one, then follow the upgrade notes.

- **Version:** ${version}
- **Source:** the \`libraries\` repository, folder \`packages/${name}/\`
- **Upgrade notes:** \`packages/${name}/CHANGELOG.md\` in the same repository
- **Vendored with:** \`npm run vendor -- ${name} ${consumer}\` in the libraries repository

| File | What it is |
|---|---|
${rows.join("\n")}
| \`LICENSE\` | MIT |
${provided}
Import the bundles by relative path. Nothing here needs installing.
`;
}

function parseConsumer(spec) {
  const [name = "", ...rest] = spec.split("/").filter((part) => part !== "");
  if (
    name === "" ||
    spec.startsWith("/") ||
    spec.includes("\\") ||
    rest.some((part) => part === "." || part === "..")
  ) {
    throw new Error(`"${spec}" is not <consumer>[/<folder>]: a checkout name, then a folder inside it`);
  }
  return { name, folder: rest.join("/") };
}

async function wardCopy(root) {
  const dir = join(root, "ward");
  const names = existsSync(dir)
    ? (await readdir(dir, { withFileTypes: true })).filter((entry) => entry.isFile()).map((entry) => entry.name)
    : [];
  if (names.length === 0) throw new Error(`ward/ holds no copy: refresh it from wzd_auth first (see ward.md)`);
  return {
    names: names.sort(),
    async write(target) {
      await mkdir(target, { recursive: true });
      await Promise.all(names.map((name) => copyFile(join(dir, name), join(target, name))));
      return names;
    },
  };
}

async function builtFiles(root, packageDir, manifest, consumer) {
  const temporary = await mkdtemp(join(tmpdir(), "libraries-vendor-"));
  try {
    const { files } = await buildLibrary(packageDir, join(temporary, "dist"));
    const bundles = await Promise.all(files.map(async (file) => [basename(file), await readFile(file)]));
    return new Map([
      ...bundles,
      ["LICENSE", await readFile(join(root, "LICENSE"))],
      ["README.md", Buffer.from(vendorReadme(manifest, consumer))],
    ]);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}

async function differingFiles(target, built) {
  const differing = [];
  for (const [name, content] of built) {
    const file = join(target, name);
    if (!existsSync(file) || !content.equals(await readFile(file))) differing.push(name);
  }
  return differing;
}

async function headingOf(target) {
  const file = join(target, "README.md");
  return existsSync(file) ? (await readFile(file, "utf8")).split("\n", 1)[0].trimEnd() : null;
}

async function packageCopy(root, library, consumer) {
  const packageDir = join(root, "packages", library);
  if (!existsSync(join(packageDir, "package.json"))) {
    const known = ["ward", ...(await libraryNames(root))];
    throw new Error(`no library named ${library}: the libraries are ${known.join(", ")}`);
  }
  const manifest = await readLibrary(packageDir);
  const bundles = manifest.entries.flatMap(({ out }) => [`${out}.js`, `${out}.d.ts`]);
  return {
    names: [...bundles, "LICENSE", "README.md"].sort(),
    async write(target, where) {
      const built = await builtFiles(root, packageDir, manifest, consumer);
      const differing = await differingFiles(target, built);
      const changed = differing.filter((name) => bundles.includes(name)).sort();
      const { name, version } = manifest;
      if (changed.length > 0 && (await headingOf(target)) === vendoredHeading(manifest)) {
        throw new Error(
          `refusing to vendor into ${where}: the copy says ${name} ${version}, and so does this build, but the code ` +
            `is not the same (${changed.join(", ")}). Either the copy was edited, or the library changed without a ` +
            `new version. Give the library a new version, or delete ${where} and vendor again.`,
        );
      }
      await mkdir(target, { recursive: true });
      for (const file of differing) await writeFile(join(target, file), built.get(file));
      return differing.sort();
    },
  };
}

export async function vendor({ library, consumer, root = LIBRARIES_ROOT, projects = projectsDir() }) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(library)) throw new Error(`"${library}" is not a library name`);
  const { name, folder } = parseConsumer(consumer);
  const checkout = findCheckout(name, projects);
  const base = join(checkout, folder);
  if (!existsSync(base) || !statSync(base).isDirectory()) {
    throw new Error(`the ${name} checkout has no folder ${folder}`);
  }
  const spec = folder === "" ? name : `${name}/${folder}`;
  const copy = library === "ward" ? await wardCopy(root) : await packageCopy(root, library, spec);

  const target = join(base, "vendor", library);
  const where = `${spec}/vendor/${library}`;
  const present = existsSync(target) ? await readdir(target) : [];
  const strays = present.filter((entry) => !copy.names.includes(entry)).sort();
  if (strays.length > 0) {
    throw new Error(
      `refusing to vendor into ${where}: it holds files that are not part of a copy ` +
        `(${strays.join(", ")}). Remove them, or pick the right directory.`,
    );
  }

  const written = await copy.write(target, where);
  return { target, where, files: written.map((entry) => join(target, entry)) };
}

const USAGE = "usage: npm run vendor -- <library> <consumer>[/<folder>]   (for example: theme wicket/web)";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length !== 2 || args.some((arg) => arg.startsWith("-"))) {
    console.error(USAGE);
    process.exitCode = 2;
  } else {
    try {
      const { where, files } = await vendor({ library: args[0], consumer: args[1] });
      for (const file of files) console.log(`wrote ${where}/${basename(file)}`);
      if (files.length === 0) console.log(`${where} holds this build already, so nothing was written`);
    } catch (error) {
      console.error(`vendor: ${error instanceof Error ? error.message : String(error)}`);
      process.exitCode = 1;
    }
  }
}
