# libraries

The estate's shared libraries as source, one npm workspace each, built to bundled ES modules and vendored into apps
as compiled copies; plus Ward's compiled copy in `ward/`. [README.md](README.md) has the commands,
and [docs/vendoring.md](docs/vendoring.md) the vendoring and upgrade steps and the `library` field.

This repository has no corpus yet. Its briefs live in my-personal-skills' corpus with board tickets: run brief-board
from the my-personal-skills checkout, and write the outcome, the log entry and the status line there.

## Rules

1. Edit a library's source here and nowhere else. Never edit a vendored copy, in any repo: fix the library, then
   vendor it again. Review.
2. Edit Ward only in wzd_auth (the `ward-auth` repository). Refresh `ward/` with Ward's own vendor script, as
   [ward.md](ward.md) says, and never by hand. Review.
3. Keep one workspace per library in `packages/<name>/`, each with its version, `CHANGELOG.md` and a `README.md` that
   is its contract. Review.
4. Bump the version and write a changelog entry with every change a consumer sees: a major when a consumer must
   change code, a minor for an addition, a patch for a fix. Update the README table's version.
   `test/libraries.test.ts` holds the three versions equal and a library's exports to the names in its README, and the
   vendor script refuses other code under the version a copy says. The bump's size: review.
5. Ship server and browser code as separate bundles (separate `library.entries`). A browser bundle never imports
   `node:`; a server bundle never imports React. `test/libraries.test.ts` reads the built bundles; a server entry's
   `out` ends in `-server`, or the test doesn't know it.
6. Follow the base-ui skill in a React library, and ship no class strings until a spike shows that each consumer's
   Tailwind build sees class names inside `vendor/`: headless hooks, stores and functions only. Review.
7. Add no CI, package registry or second remote. `origin` is the owner's GitHub repository; push only checked work.
   Review.
8. Write English, and no comments (house-style rule 24). The rule keeps a doc comment on a library's exported API,
   which consumers read in the `.d.ts`. Review.
9. Keep personal data and machine details out: the repository is public. No real names (the GitHub handle aside),
   email addresses, machine paths, host names, addresses or the domain, in files or in commit messages. Review.

## Commands

- `npm run check`: typecheck, lint, format check, conventions, tests. Run it once, after your last change, before
  every hand-back. It keeps going after a failing step; read `node_modules/.cache/check/last.log` rather than running
  it again.
- While you work, `npm run check:fast` (the typecheck, then ESLint on the changed files) and the test files you
  touched are enough: `npx vitest run test/vendor.test.ts`.
- `npm run build`, `npm run vendor -- <library> <consumer>[/<folder>]`, `npm run versions [-- <library>]`.
- `npm run house-style:sync -- <tag>` refreshes `vendor/house-style/`.

## Places that mislead

- `ward/` is a vendored copy outside `vendor/`. ESLint, Prettier, knip and the typecheck skip it by name.
- `vendor/house-style/` is this repository's own copy of the harness; the `vendor` script writes into other repos.
- One root `tsconfig.json` typechecks `test/` and every `packages/*/src`. A package's own `tsconfig.json` serves its
  declaration build.
- The tests copy `test/fixtures/packages/example/` into the system's temporary folder and build it there, so two test
  files never share a `dist/`. The fixture stubs React's types through `paths` in its `tsconfig.json`.
- The build transpiles `.ts` only, as Ward's does; a library with `.tsx` sources needs the transform extended first.
- ESLint's allowances for scripts (`console`, `process.env`, Node's globals) cover the root `scripts/` only, by the
  `scripts` option of the house-style config. `packages/sprites/scripts/sheet.mjs` lives without them: its page code is
  in an `.html` template and it writes with `process.stdout.write`.
- In `sprites`, a raised arm or a held thing goes into a pose's `holds` or `hand`, never into the body grid:
  `checkCharacter` counts the body grid in the height.
