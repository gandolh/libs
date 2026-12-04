# theme changelog

## 1.0.0 (2026-12-04)

The first version: the Light / Dark / System store with `useTheme` and `useResolvedTheme`, the ES5 boot script, and
the `themeBoot` Vite plugin, as the README describes.

Switching an app that copied the base-ui skill's store: vendor the library, make the store module call
`createThemeStore` with the app's name (and `carryOverBareKey: true` if it read the bare `theme` key, and
`themeColor` if its store rewrote the theme-color meta), add `themeBoot` with the same options to `vite.config.ts`,
and delete the inline script from `index.html`.
