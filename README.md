# libraries

The estate's shared libraries, kept here as source. An app never installs one. It gets a compiled copy, an ES module
and its `.d.ts` per bundle, written into its own `vendor/<library>/` folder by this repository's vendor script, with a
README naming the version and the source folder. Ward's library travels the same way, but its source stays in the
`ward-auth` repository. This repository holds Ward's compiled copy and a link to that source, so every library can be
fetched from one place.

| Library | Version | What it does | Contract |
|---|---|---|---|
| `push` | 1.1.1 | Web Push: whether the browser can take it, turning it on and off, the subscription helpers and the worker wait, and on the server the sender and one delivery's outcome | [packages/push/README.md](packages/push/README.md) |
| `theme` | 1.2.0 | The Light / Dark / System theme: a store with React hooks, the boot script, and a Vite plugin that puts the script in the page's head | [packages/theme/README.md](packages/theme/README.md) |
| `ward` | 1.4.0 | Local accounts, sessions, lockout and Sign in with Ward: a Fastify server bundle and unstyled React hooks | [ward.md](ward.md) |

## Commands

```sh
npm install
npm run build                     # build every library into its packages/<name>/dist/
npm run vendor -- <library> <consumer>[/<folder>]
npm run versions [-- <library>]   # every vendored copy in the checkouts, with its version
npm run check                     # typecheck, lint, format check, conventions, tests
```

Node 26 or newer.

## Vendoring a library

```sh
npm run vendor -- ward wicket/server
```

`<consumer>` is the name of a checkout. The script looks for it in the projects folder (`PROJECTS_DIR`, or the default
in `scripts/checkouts.mjs`), directly or one group folder down, and stops if it finds none or two. `<folder>` is a
folder inside that checkout, and it must exist.

The script builds the library into a temporary folder, then writes the copy into `<folder>/vendor/<library>/`: each
bundle and its `.d.ts`, `LICENSE` and a generated `README.md`. A build that fails leaves the app's folder as it was. The
script refuses a target that holds any other file, so a copy never mixes with app code. It prints each file it writes,
which is none when the copy is this build already, and commits nothing. The consumer commits `vendor/<library>/` in its
own repository and imports the bundles by relative path.

A copy's code is the code of the version it says. When the copy's README names the version being vendored and one of
its bundles differs from the new build, the script writes nothing, exits 1 and names the files. Either somebody edited
the copy, or the library changed without a new version. Give the library a new version, or delete the copy's folder and
vendor again; git then shows what that changed.

`ward` is copied from `ward/` as it is, Ward's own README included, and without that comparison.

## Upgrading a consumer

1. A change to a library bumps its version (a major when a consumer must change code) and writes its `CHANGELOG.md`
   entry: what changed, and what a consumer does about it. `npm run check` fails when the version in `package.json`, at
   the top of the changelog and in the table above are not the same.
2. Each consumer moves in its own change. Run the vendor script, read the changelog entries between the version in its
   copy's README and the new one, adapt, run the consumer's checks, commit `vendor/<library>/` with the adaptation,
   and ship it with the consumer's deploy.
3. `npm run versions -- <library>` lists every copy across the checkouts with its version, so drift shows. It reads
   the first line of each `vendor/<x>/README.md` and filters on the folder name. Ward's copies sit in `vendor/ward/`,
   while their heading says `ward-auth`.

A consumer never edits its copy. A fix goes into the library here, then out by the vendor script. `versions` doesn't
show an edited copy. The vendor script does, the next time it vendors that version over it.

## Adding a library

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

  The first entry's `out` is the library's name; a further entry's is `<name>-<part>`. `describe` fills the copy's
  file table, and `provides` lists what the app must have (it may be empty).
- `tsconfig.json`, extending `../../tsconfig.base.json`, which the declaration build reads.
- `src/`, with its tests beside the code (`*.test.ts`).
- `CHANGELOG.md`, newest first, and `README.md`, the contract: what it does, its API, what the app provides.
- A row in the table above.

`scripts/build-library.mjs` builds it the way Ward's library is built: rollup with node-resolve, TypeScript
transpiled file by file, and rollup-plugin-dts for one `.d.ts` per entry. The peer dependencies (and their subpaths,
such as `react/jsx-runtime`) and `node:` modules stay imports. Any rollup warning fails the build.

## Rules

- Edit a library's source here and nowhere else. Edit Ward's source only in the `ward-auth` repository.
- Every change a consumer sees comes with a version bump and a changelog entry.
- Server and browser code ship as separate bundles, so a browser bundle never imports `node:` and a server bundle
  never imports React.
- A React library follows the base-ui skill and ships no class strings until a spike shows that each consumer's
  Tailwind build sees class names inside `vendor/`.
- No package registry and no CI. The repository is public on GitHub.

MIT licensed; see [LICENSE](LICENSE).
