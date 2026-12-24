# theme

The Light / Dark / System theme of an estate web app (the base-ui skill's rule 14): a store with its React hooks, the
boot script that sets the theme before the first paint, and a Vite plugin that puts that script in the page's head.
It ships no markup and no class strings. Each app keeps its own switch, a `RadioGroup` (rule 16), and its labels.

## Bundles

| File | Entry | What it holds |
|---|---|---|
| `theme.js` | `src/index.ts` | Browser bundle: the theme store, its React hooks and the boot script |
| `theme-vite.js` | `src/vite.ts` | Vite plugin: puts the boot script in the page's head |

The app provides React 18 or newer, and Vite 6 or newer for `theme-vite.js` only. `theme-vite.js` imports neither
React nor the store.

## API

```ts
export type Theme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";
export interface ThemeOptions {
  app: string;
  themeColor?: { light: string; dark: string };
  carryOverBareKey?: boolean;
  colorSchemeMeta?: boolean;
}
export interface ThemeStore {
  getTheme(): Theme;
  setTheme(theme: Theme): void;
  subscribe(listener: () => void): () => void;
  useTheme(): Theme;
  useResolvedTheme(): ResolvedTheme;
}
export function isTheme(value: unknown): value is Theme;
export function createThemeStore(options: ThemeOptions): ThemeStore;
export function themeBootScript(options: ThemeOptions): string;
export function themeBoot(options: ThemeOptions): Plugin; // theme-vite.js, its only export; Plugin is Vite's type
```

The store's methods are closures, so a consumer may destructure them.

## Behaviour

- The choice is kept in `localStorage` under `<app>.theme` and put on `<html data-theme>` as `light`, `dark` or
  `system`. The app's stylesheet does the rest (`color-scheme`, `light-dark()` tokens and the `dark:` variant, as the
  base-ui skill's theme reference says).
- A first visit is light, whatever the system's setting. An unknown stored value reads as light.
- Storage that throws gives light, and a pick still applies for the life of the tab.
- `createThemeStore` reads the saved choice when it is called, then sets `<html data-theme>` (and the theme-color
  meta, when asked) to match, which repeats what the boot script did. It writes storage only for a carry-over. With no
  `window` (a test or server import) it reads light and touches nothing.
- `setTheme` sets the attribute, writes `<app>.theme`, and calls every subscriber.
- A pick in one tab shows in the app's other open tabs at once: the attribute, the metas and every subscriber, with
  nothing written in answer (since 1.2.0).
- `useTheme()` returns the choice. `useResolvedTheme()` returns `dark` for Dark, or for System while
  `prefers-color-scheme: dark` matches, and re-renders on either change: for code that must know the theme in force,
  such as a canvas or a map style. Where `matchMedia` is missing, System resolves to light.

## Options

- `app` must match `^[a-z0-9][a-z0-9-]*$`, or `createThemeStore`, `themeBootScript` and `themeBoot` throw. The key is
  built from it, so no app can write the bare `theme` key.
- `carryOverBareKey` (default `false`): when `<app>.theme` holds no valid value and the bare `theme` key holds
  `light`, `dark` or `system`, that value is written to `<app>.theme` and used. The bare key is never written or
  deleted. It is off by default, because every app served under one origin shares one `localStorage`, and an app that
  never used the bare key would pick up another app's choice. Apps that carried over before the library pass `true`.
- `themeColor`: two `#rrggbb` colours, or the functions throw. When given, the store and the boot script set the
  first `<meta name="theme-color">`'s `content` to the dark colour while the theme in force is dark and to the light
  one otherwise, and the store keeps it current while System follows a `prefers-color-scheme` change. The page needs
  that meta in its `<head>`. Without the option the tag is never touched.
- `colorSchemeMeta` (default `false`, since 1.1.0): when true, the store and the boot script set the first
  `<meta name="color-scheme">`'s `content` to `light dark` while the choice is System and to the choice (`light` or
  `dark`) otherwise, on creation and on every pick. A system change doesn't touch it, since System's value doesn't
  depend on the system. A page without that meta is skipped without an error. Without the option the tag is never
  touched.

## The boot script

`themeBootScript(options)` returns plain ES5 (no arrow functions, no `let`) wrapped in a function that runs at once: the
app's key inserted with `JSON.stringify`, the carry-over only when asked, the theme-color meta update only when
`themeColor` is set, and the color-scheme meta update only when `colorSchemeMeta` is set. Run before the first paint, it
leaves the same `data-theme`, metas and storage as `createThemeStore` with the same options.

`themeBoot(options)` returns a Vite plugin named `libraries-theme-boot` whose `transformIndexHtml` adds
`{ tag: "script", children: themeBootScript(options), injectTo: "head" }`. A blocking script anywhere in `<head>`
runs before the first paint. Vite appends it to the head, after any theme-color meta written in `index.html`. The
script is inline, which the estate's Content-Security-Policy allows; a `script-src` added later needs its hash. An
app that doesn't build from Vite's `index.html` inlines `themeBootScript(options)` itself.

## Using it

```ts
// src/lib/theme.ts
import { createThemeStore } from "../../vendor/theme/theme.js";

export type { Theme } from "../../vendor/theme/theme.js";

export const { getTheme, setTheme, useTheme } = createThemeStore({ app: "wicket", carryOverBareKey: true });
```

```ts
// vite.config.ts
import { themeBoot } from "./vendor/theme/theme-vite.js";

export default defineConfig({
  plugins: [react(), tailwindcss(), themeBoot({ app: "wicket", carryOverBareKey: true })],
});
```

The store and the plugin take the same options. Delete the inline script from `index.html`.

## Not covered by the library

An app that resolves System into `data-theme` (the skill's second form), keeps the theme in a store with other display
settings, syncs it per profile, or defaults to dark keeps its own store for now.
