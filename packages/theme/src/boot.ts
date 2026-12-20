import {
  COLOR_SCHEME_META,
  DARK_QUERY,
  LEGACY_THEME_KEY,
  settingsFrom,
  THEME_COLOR_META,
  type ThemeOptions,
} from "./options.js";

const VALID = (name: string) => `${name} === "light" || ${name} === "dark" || ${name} === "system"`;

/**
 * The inline script that sets `<html data-theme>` (and the theme-color and color-scheme metas, when asked) before the
 * first paint.
 * Plain ES5, so it runs in any browser; it agrees with `createThemeStore` called with the same options.
 */
export function themeBootScript(options: ThemeOptions): string {
  const { key, themeColor, carryOverBareKey, colorSchemeMeta } = settingsFrom(options);
  const ownKey = JSON.stringify(key);
  const lines = [
    "(function () {",
    '  var theme = "light";',
    "  try {",
    `    var stored = localStorage.getItem(${ownKey});`,
  ];
  if (carryOverBareKey) {
    lines.push(
      `    if (!(${VALID("stored")})) {`,
      `      var legacy = localStorage.getItem(${JSON.stringify(LEGACY_THEME_KEY)});`,
      `      stored = ${VALID("legacy")} ? legacy : null;`,
      `      if (stored) localStorage.setItem(${ownKey}, stored);`,
      "    }",
    );
  }
  lines.push(
    '    if (stored === "dark" || stored === "system") theme = stored;',
    "  } catch (error) {",
    '    theme = "light";',
    "  }",
    "  document.documentElement.dataset.theme = theme;",
  );
  if (colorSchemeMeta) {
    lines.push(
      `  var scheme = document.querySelector(${JSON.stringify(COLOR_SCHEME_META)});`,
      '  if (scheme) scheme.setAttribute("content", theme === "system" ? "light dark" : theme);',
    );
  }
  if (themeColor !== null) {
    const query = JSON.stringify(DARK_QUERY);
    lines.push(
      `  var meta = document.querySelector(${JSON.stringify(THEME_COLOR_META)});`,
      `  var dark = theme === "dark" || (theme === "system" && typeof matchMedia === "function" && matchMedia(${query}).matches);`,
      `  if (meta) meta.setAttribute("content", dark ? ${JSON.stringify(themeColor.dark)} : ${JSON.stringify(themeColor.light)});`,
    );
  }
  lines.push("})();");
  return lines.join("\n");
}
