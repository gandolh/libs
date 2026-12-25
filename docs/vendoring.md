# Vendoring

How a library gets from this repository into an app, and how it stays current there.

## Give an app a library

```sh
npm run vendor -- ward wicket/server
```

The first argument is the library. The second is `<consumer>[/<folder>]`:

- `<consumer>` is the name of a checkout. The script looks for it in the projects folder (`PROJECTS_DIR`, or the default
  in `scripts/checkouts.mjs`), directly or one group folder down, and stops if it finds none or two.
- `<folder>` is a folder inside that checkout, and it must exist.

The script builds the library into a temporary folder, then writes the copy into `<folder>/vendor/<library>/`: each
bundle and its `.d.ts`, `LICENSE` and a generated `README.md`. A build that fails leaves the app's folder as it was. The
script refuses a target that holds any other file, so a copy never mixes with the app's own code. It prints each file it
writes, which is none when the copy is this build already, and commits nothing. The app commits `vendor/<library>/` in
its own repository and imports the bundles by relative path.

A copy's code is the code of the version it says. When the copy's README names the version being vendored and one of
its bundles differs from the new build, the script writes nothing, exits 1 and names the files. Either somebody edited
the copy, or the library changed without a new version. Give the library a new version, or delete the copy's folder and
vendor again; git then shows what that changed.

`ward` is copied from `ward/` as it is, Ward's own README included, and without that comparison.

## Upgrade an app

1. A change to a library bumps its version (a major when an app must change code) and writes its `CHANGELOG.md` entry:
   what changed, and what an app does about it. `npm run check` fails when the version in `package.json`, at the top of
   the changelog and in the main README's table are not the same.
2. Each app moves in its own change. Run the vendor script, read the changelog entries between the version in its copy's
   README and the new one, adapt, run the app's checks, commit `vendor/<library>/` with the adaptation, and ship it with
   the app's next deploy.
3. `npm run versions -- <library>` lists every copy across the checkouts with its version, so you can see which apps are
   behind. It reads the first line of each `vendor/<x>/README.md` and filters on the folder name. Ward's copies sit in
   `vendor/ward/`, while their heading says `ward-auth`.

Nobody edits a copy in an app. A fix goes into the library here, then out by the vendor script. `versions` doesn't show
an edited copy. The vendor script does, the next time it vendors that version over it.

## Add a library

A library is one npm workspace in `packages/<name>/`:

- `package.json` with `"name": "@libraries/<name>"`, its version, `"private": true`, `"type": "module"`, the app's
  packages under `peerDependencies`, exact development pins, and the `library` field:

  ```json
  "library": {
    "entries": [
      { "entry": "src/index.ts", "out": "example", "describe": "Browser bundle: what it holds" },
      { "entry": "src/server.ts", "out": "example-server", "describe": "Server bundle: what it holds" }
    ],
    "provides": ["React 18 or newer"]
  }
  ```

  The first entry's `out` is the library's name; a further entry's is `<name>-<part>`. `describe` fills the copy's file
  table, and `provides` lists what the app must have (it may be empty).
- `tsconfig.json`, extending `../../tsconfig.base.json`, which the declaration build reads.
- `src/`, with its tests beside the code (`*.test.ts`).
- `CHANGELOG.md`, newest first, and `README.md`, the contract: what it does, its API, what the app provides.
- A row in the main README's table.

Server and browser code are separate entries, so a browser bundle never imports `node:` and a server bundle never
imports React. A React library ships hooks and functions, and no class names.

## The build

`scripts/build-library.mjs` builds a library with rollup: node-resolve, TypeScript transpiled file by file, and
rollup-plugin-dts for one `.d.ts` per entry. The peer dependencies (and their subpaths, such as `react/jsx-runtime`) and
`node:` modules stay imports. Any rollup warning fails the build.
