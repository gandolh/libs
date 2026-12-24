# theme changelog

## 1.2.0 (2026-12-24)

A theme picked in one tab shows in the app's other open tabs without a reload. The store listens to the window's
`storage` event for its own key, and for the storage being cleared, which reads as light. It then sets `data-theme` and
the metas the app asked for, and calls every subscriber, so `useTheme` and `useResolvedTheme` render again. It writes
nothing in answer. The boot script is the same.

No app changes its code: vendor the library with the app's next web change. A test that stubs `window` with an object
that has no `addEventListener` keeps passing.

## 1.1.0 (2026-12-20)

A new option, `colorSchemeMeta` (off by default). When it is on, the store and the boot script set the first
`<meta name="color-scheme">` to `light dark` while the choice is System and to the choice (`light` or `dark`)
otherwise, on creation and on every pick. A page without that meta is skipped. Without the option nothing changes: the
boot script is byte for byte 1.0.0's.

Switching an app whose own store rewrote that meta (almanac, satchel): vendor the library, call `createThemeStore` and
`themeBoot` with `{ app, themeColor, colorSchemeMeta: true }` (satchel adds `carryOverBareKey: true`), delete the inline
script from `index.html`, and keep its `color-scheme` and `theme-color` metas.

## 1.0.0 (2026-12-04)

The first version: the Light / Dark / System store with `useTheme` and `useResolvedTheme`, the ES5 boot script, and
the `themeBoot` Vite plugin, as the README describes.

Switching an app that copied the base-ui skill's store: vendor the library, make the store module call
`createThemeStore` with the app's name (and `carryOverBareKey: true` if it read the bare `theme` key, and
`themeColor` if its store rewrote the theme-color meta), add `themeBoot` with the same options to `vite.config.ts`,
and delete the inline script from `index.html`.
