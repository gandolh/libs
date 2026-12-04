import { existsSync } from "node:fs";
import { readFile, readdir, rm } from "node:fs/promises";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { nodeResolve } from "@rollup/plugin-node-resolve";
import { rollup } from "rollup";
import { dts } from "rollup-plugin-dts";
import ts from "typescript";

export const LIBRARIES_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const SCOPE = "@libraries/";
const NAME = /^[a-z0-9][a-z0-9-]*$/;
const VERSION = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

export async function readLibrary(packageDir) {
  const file = join(packageDir, "package.json");
  const manifest = JSON.parse(await readFile(file, "utf8"));
  const where = relative(process.cwd(), file) || file;
  const fail = (message) => {
    throw new Error(`${where}: ${message}`);
  };

  if (typeof manifest.name !== "string" || !manifest.name.startsWith(SCOPE)) {
    fail(`"name" must be ${SCOPE}<name>`);
  }
  const name = manifest.name.slice(SCOPE.length);
  if (!NAME.test(name)) fail(`"${name}" is not a library name: lowercase letters, digits and dashes`);
  if (basename(packageDir) !== name) fail(`${manifest.name} must sit in a folder named ${name}`);
  if (typeof manifest.version !== "string" || !VERSION.test(manifest.version)) {
    fail(`"version" must be an exact version, such as 1.0.0`);
  }

  const library = manifest.library;
  if (typeof library !== "object" || library === null) fail(`no "library" field`);
  if (!Array.isArray(library.entries) || library.entries.length === 0) fail(`"library.entries" lists no entry`);
  const entries = library.entries.map((item, index) => {
    const at = `"library.entries[${index}]"`;
    if (typeof item !== "object" || item === null) fail(`${at} is not an object`);
    const { entry, out, describe } = item;
    if (typeof entry !== "string" || !existsSync(join(packageDir, entry))) fail(`${at}.entry names no file`);
    const fits =
      index === 0
        ? out === name
        : typeof out === "string" && out.startsWith(`${name}-`) && NAME.test(out.slice(name.length + 1));
    if (!fits) fail(`${at}.out must be ${index === 0 ? `"${name}"` : `"${name}-<part>"`}`);
    if (typeof describe !== "string" || describe.trim() === "") fail(`${at}.describe is empty`);
    return { entry, out, describe };
  });
  const outs = entries.map((entry) => entry.out);
  if (new Set(outs).size !== outs.length) fail(`"library.entries" repeats an out name`);
  if (!Array.isArray(library.provides) || library.provides.some((line) => typeof line !== "string")) {
    fail(`"library.provides" must be a list of lines (it may be empty)`);
  }

  return {
    name,
    version: manifest.version,
    entries,
    provides: library.provides,
    peers: Object.keys(manifest.peerDependencies ?? {}),
  };
}

export function bannerFor({ name, version }) {
  return (
    `// ${name} ${version}, built from the libraries repository (packages/${name}/).\n` +
    `// MIT licensed; see LICENSE beside this file. Do not edit a vendored copy: vendor a newer build over it.`
  );
}

function externalFor(peers) {
  return (id) => id.startsWith("node:") || peers.some((peer) => id === peer || id.startsWith(`${peer}/`));
}

function typescriptSources() {
  return {
    name: "libraries-typescript",
    resolveId(source, importer) {
      if (importer === undefined || !source.startsWith(".") || !source.endsWith(".js")) return null;
      const candidate = resolve(dirname(importer), `${source.slice(0, -3)}.ts`);
      return existsSync(candidate) ? candidate : null;
    },
    transform(code, id) {
      if (!id.endsWith(".ts") || id.endsWith(".d.ts")) return null;
      const output = ts.transpileModule(code, {
        fileName: id,
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2022,
          removeComments: false,
          verbatimModuleSyntax: false,
          isolatedModules: true,
          sourceMap: false,
        },
      });
      return { code: output.outputText, map: null };
    },
  };
}

function failOnWarnings({ file, warnings }) {
  if (warnings.length === 0) return;
  const lines = warnings.map((warning) => `  ${warning.code ?? "WARNING"}: ${warning.message}`);
  throw new Error(
    `rollup warned while building ${basename(file)}, and a warning fails the build:\n${lines.join("\n")}`,
  );
}

async function open(options, file) {
  const warnings = [];
  const build = await rollup({
    ...options,
    onwarn(warning) {
      warnings.push(warning);
    },
  });
  return { build, file, warnings };
}

export async function buildLibrary(packageDir) {
  const library = await readLibrary(packageDir);
  const dist = join(packageDir, "dist");
  await rm(dist, { recursive: true, force: true });

  const banner = bannerFor(library);
  const external = externalFor(library.peers);
  const tsconfig = join(packageDir, "tsconfig.json");
  const dtsOptions = existsSync(tsconfig) ? { tsconfig } : {};
  const bundles = [];
  try {
    for (const { entry, out } of library.entries) {
      const input = join(packageDir, entry);
      const code = [typescriptSources(), nodeResolve({ preferBuiltins: true })];
      bundles.push(await open({ input, external, plugins: code }, join(dist, `${out}.js`)));
      failOnWarnings(bundles.at(-1));
      bundles.push(await open({ input, external, plugins: [dts(dtsOptions)] }, join(dist, `${out}.d.ts`)));
      failOnWarnings(bundles.at(-1));
    }
    for (const { build, file } of bundles) await build.write({ file, format: "es", banner, sourcemap: false });
    bundles.forEach(failOnWarnings);
  } catch (error) {
    await rm(dist, { recursive: true, force: true });
    throw error;
  } finally {
    await Promise.all(bundles.map(({ build }) => build.close()));
  }
  return { ...library, files: bundles.map(({ file }) => file) };
}

export async function libraryNames(root = LIBRARIES_ROOT) {
  const dir = join(root, "packages");
  const found = await readdir(dir, { withFileTypes: true }).catch(() => []);
  return found
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => entry.name)
    .sort();
}

const USAGE = "usage: node scripts/build-library.mjs --all | <library>";

async function main(args) {
  if (args.length !== 1 || (args[0].startsWith("-") && args[0] !== "--all")) {
    console.error(USAGE);
    return 2;
  }
  const names = args[0] === "--all" ? await libraryNames() : [args[0]];
  if (names.length === 0) {
    console.log("build-library: packages/ holds no library yet");
    return 0;
  }
  for (const name of names) {
    const packageDir = join(LIBRARIES_ROOT, "packages", name);
    if (!existsSync(join(packageDir, "package.json"))) {
      throw new Error(`no library named ${name}: packages/${name}/package.json is missing`);
    }
    const { files } = await buildLibrary(packageDir);
    for (const file of files) console.log(`built ${relative(LIBRARIES_ROOT, file)}`);
  }
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = await main(process.argv.slice(2));
  } catch (error) {
    console.error(`build-library: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}
