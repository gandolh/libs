import { readFile, readdir, rm } from "node:fs/promises";
import { isBuiltin } from "node:module";
import { join } from "node:path";
import ts from "typescript";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { buildLibrary, libraryNames, readLibrary } from "../scripts/build-library.mjs";
import { REPO, scratchFolder } from "./scratch.js";

const importsOf = (code: string) => ts.preProcessFile(code).importedFiles.map((file) => file.fileName);

function exportsOf(code: string): string[] {
  const names: string[] = [];
  for (const statement of ts.createSourceFile("api.ts", code, ts.ScriptTarget.ESNext).statements) {
    if (ts.isExportDeclaration(statement)) {
      const clause = statement.exportClause;
      if (clause === undefined || !ts.isNamedExports(clause)) throw new Error("an export * names nothing to compare");
      names.push(...clause.elements.map((element) => element.name.text));
    } else if (
      ts.canHaveModifiers(statement) &&
      ts.getModifiers(statement)?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword)
    ) {
      const named = ts.isVariableStatement(statement) ? [...statement.declarationList.declarations] : [statement];
      for (const { name } of named as { name?: ts.Node }[]) {
        if (name === undefined || !ts.isIdentifier(name)) throw new Error("an export without a plain name");
        names.push(name.text);
      }
    }
  }
  return names;
}

function apiBlocks(readme: string): string[] {
  const [contract = ""] = readme.split(/^## Using it$/m, 1);
  return [...contract.matchAll(/^```ts\n([\s\S]*?)^```$/gm)].map((match) => match[1] ?? "");
}

const sorted = (names: string[]) => [...new Set(names)].sort();

describe.each(await libraryNames())("%s", (name) => {
  const packageDir = join(REPO, "packages", name);
  let scratch: string;
  let bundles: Map<string, string>;

  beforeAll(async () => {
    scratch = await scratchFolder(`library-${name}`);
    const out = join(scratch, "dist");
    await buildLibrary(packageDir, out);
    bundles = new Map();
    for (const file of await readdir(out)) bundles.set(file, await readFile(join(out, file), "utf8"));
  }, 60_000);

  afterAll(async () => {
    await rm(scratch, { recursive: true, force: true });
  });

  it("keeps React out of its server bundles", () => {
    for (const [file, code] of bundles) {
      if (!/-server\.(?:js|d\.ts)$/.test(file)) continue;
      expect(
        importsOf(code).filter((from) => /^react(?:-dom)?(?:\/|$)/.test(from)),
        file,
      ).toEqual([]);
    }
  });

  it("keeps Node's own modules out of its first bundle", () => {
    for (const file of [`${name}.js`, `${name}.d.ts`]) {
      expect(
        importsOf(bundles.get(file) ?? "").filter((from) => from.startsWith("node:") || isBuiltin(from)),
        file,
      ).toEqual([]);
    }
  });

  it("has one version in package.json, its changelog and the README's table", async () => {
    const { version } = await readLibrary(packageDir);
    const changelog = await readFile(join(packageDir, "CHANGELOG.md"), "utf8");
    const table = await readFile(join(REPO, "README.md"), "utf8");
    expect({
      changelog: /^## (\S+)/m.exec(changelog)?.[1],
      table: new RegExp(`^\\| \`${name}\` \\| (\\S+) \\|`, "m").exec(table)?.[1],
    }).toEqual({ changelog: version, table: version });
  });

  it("exports the names its README documents", async () => {
    const readme = await readFile(join(packageDir, "README.md"), "utf8");
    const declared = [...bundles].filter(([file]) => file.endsWith(".d.ts")).flatMap(([, code]) => exportsOf(code));
    expect(sorted(declared)).toEqual(sorted(apiBlocks(readme).flatMap(exportsOf)));
    expect(declared.length).toBeGreaterThan(0);
  });
});
