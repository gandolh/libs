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

The script builds the library and writes the copy into `<folder>/vendor/<library>/`: each bundle and its `.d.ts`,
`LICENSE` and a generated `README.md`. It refuses a target that holds any other file, so a copy never mixes with the
app's own code. `ward` is copied from `ward/` as it is, Ward's own README included. The script prints each file it
writes and commits nothing. The app commits `vendor/<library>/` in its own repository and imports the bundles by
relative path.

## Upgrade an app

1. A change to a library bumps its version (a major when an app must change code) and writes its `CHANGELOG.md` entry:
   what changed, and what an app does about it.
2. Each app moves in its own change. Run the vendor script, read the changelog entries between the version in its copy's
   README and the new one, adapt, run the app's checks, commit `vendor/<library>/` with the adaptation, and ship it with
   the app's next deploy.
3. `npm run versions -- <library>` lists every copy across the checkouts with its version, so you can see which apps are
   behind. It reads the first line of each `vendor/<x>/README.md` and filters on the folder name. Ward's copies sit in
   `vendor/ward/`, while their heading says `ward-auth`.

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
