import type { Plugin } from "vite";

import { themeBootScript } from "./boot.js";
import type { ThemeOptions } from "./options.js";

/** A Vite plugin that puts `themeBootScript(options)` in the built page's `<head>`, in place of a hand-copied script. */
export function themeBoot(options: ThemeOptions): Plugin {
  const children = themeBootScript(options);
  return {
    name: "libraries-theme-boot",
    transformIndexHtml() {
      return [{ tag: "script", children, injectTo: "head" }];
    },
  };
}
