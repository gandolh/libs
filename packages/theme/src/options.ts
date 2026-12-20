/** The theme the user picked. `system` follows the operating system, live. */
export type Theme = "light" | "dark" | "system";

/** The theme in force: System resolved by `prefers-color-scheme`. */
export type ResolvedTheme = "light" | "dark";

/** What an app tells the theme store and the boot script about itself. */
export interface ThemeOptions {
  /** The app's name: lowercase letters, digits and dashes. The choice is kept under `<app>.theme`. */
  app: string;
  /** Two `#rrggbb` colours for the first `<meta name="theme-color">`, which then follows the theme in force. */
  themeColor?: { light: string; dark: string };
  /** Copies a valid bare `theme` value into `<app>.theme` once, when the app's own key holds none. Off by default. */
  carryOverBareKey?: boolean;
  /**
   * Sets the first `<meta name="color-scheme">` to `light dark` while the choice is System and to the choice
   * otherwise. Off by default, which leaves the tag alone.
   */
  colorSchemeMeta?: boolean;
}

export interface Settings {
  key: string;
  themeColor: { light: string; dark: string } | null;
  carryOverBareKey: boolean;
  colorSchemeMeta: boolean;
}

export const LEGACY_THEME_KEY = "theme";
export const DARK_QUERY = "(prefers-color-scheme: dark)";
export const THEME_COLOR_META = 'meta[name="theme-color"]';
export const COLOR_SCHEME_META = 'meta[name="color-scheme"]';

const APP = /^[a-z0-9][a-z0-9-]*$/;
const COLOUR = /^#[0-9a-f]{6}$/i;

/** True for `light`, `dark` and `system`. */
export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark" || value === "system";
}

export function settingsFrom(options: ThemeOptions): Settings {
  const { app, themeColor, carryOverBareKey = false, colorSchemeMeta = false } = options;
  if (!APP.test(app)) {
    throw new Error(
      `theme: app "${app}" must be lowercase letters, digits and dashes, and start with a letter or digit`,
    );
  }
  if (themeColor !== undefined && !(COLOUR.test(themeColor.light) && COLOUR.test(themeColor.dark))) {
    throw new Error(`theme: themeColor needs two #rrggbb colours, got ${JSON.stringify(themeColor)}`);
  }
  return { key: `${app}.theme`, themeColor: themeColor ?? null, carryOverBareKey, colorSchemeMeta };
}
