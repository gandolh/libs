# libraries

Four small libraries shared by a family of personal web apps: push notifications, pixel people, the light and dark
theme, and sign-in. An app doesn't install them. It gets a compiled copy in its own repository.

```ts
import { createThemeStore } from "../vendor/theme/theme.js";

export const { setTheme, useTheme } = createThemeStore({ app: "lantern" });
```

| Library | Version | What it does | Its README |
|---|---|---|---|
| `push` | 1.1.1 | Web Push: can this browser take it, turning it on and off, and the sender on the server | [packages/push](packages/push/README.md) |
| `sprites` | 1.2.0 | Pixel people as text grids: the poses, the characters and their scenes, a day and night palette, and checks on the art | [packages/sprites](packages/sprites/README.md) |
| `theme` | 1.2.0 | Light, Dark or System, with React hooks and a Vite plugin that sets it before the first paint | [packages/theme](packages/theme/README.md) |
| `ward` | 1.5.0 | Accounts, sessions, lockout and Sign in with Ward, for a Fastify server and a React page | [ward.md](ward.md) |

**Status:** Personal project, used by its owner's live apps. Each library's `CHANGELOG.md` says what changed and what an
app has to do about it.

## How it works

```mermaid
flowchart LR
  src["packages/theme/src<br/>the source"] -- "npm run vendor" --> copy["lantern/web/vendor/theme/<br/>theme.js, types, licence, README"]
  copy -- "import by path" --> app["the app"]
```

There's no package registry. The vendor script compiles a library and writes the files into the app's checkout, with a
README that names the version. The app commits them, so it builds without this repository and moves to a new version when
its owner decides to. Nobody edits a copy: a fix goes into the source here and travels out again.

`ward` is the exception. Its source is in [ward-auth](https://github.com/gandolh/ward-auth), and this repository holds
only its compiled copy, so every library can be fetched from one place.

It's made for these apps. `theme` and `ward` expect React 18 or newer, or Fastify, and every library expects one way of
keeping house, so copy an idea from them rather than depend on them.

## Use it

You need Node 26 or later.

```bash
npm install
npm run build                            # compiles every library
npm run vendor -- theme lantern/web      # writes lantern/web/vendor/theme/
npm run versions                         # every copy in the checkouts, with its version
npm run check                            # types, lint, format, conventions, tests
```

`lantern` is the name of a checkout. The script looks for it in your projects folder, which `PROJECTS_DIR` names.
[docs/vendoring.md](docs/vendoring.md) covers the script, moving an app to a new version, and adding a library.

## Project layout

| Path | What lives there |
|---|---|
| `packages/` | One folder per library: source, tests, README, changelog |
| `ward/` | Ward's compiled copy. Never edited here |
| `scripts/` | The build, the vendor script and the version list |
| `test/` | The tests of those scripts |
| `docs/` | How vendoring works |

## Docs

- [docs/vendoring.md](docs/vendoring.md): giving an app a library, upgrading it, adding a new one
- [packages/push/README.md](packages/push/README.md), [packages/sprites/README.md](packages/sprites/README.md) and
  [packages/theme/README.md](packages/theme/README.md): what each library promises
- [ward.md](ward.md): Ward's copy, and how to refresh it

## License

[MIT](LICENSE)
