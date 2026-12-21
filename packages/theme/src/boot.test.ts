// @vitest-environment jsdom
import type { HtmlTagDescriptor } from "vite";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createThemeStore, themeBootScript, type ThemeOptions } from "./index.js";
import { themeBoot } from "./vite.js";

const root = document.documentElement;
const COLOURS = { light: "#eceef1", dark: "#111316" };

const STATES: Record<string, Record<string, string>> = {
  light: { "demo.theme": "light" },
  dark: { "demo.theme": "dark" },
  system: { "demo.theme": "system" },
  "a bare dark": { theme: "dark" },
  "a bare system": { theme: "system" },
  "its own key over a bare one": { "demo.theme": "light", theme: "dark" },
  nothing: {},
  garbage: { "demo.theme": "purple", theme: "nonsense" },
  "garbage and a bare dark": { "demo.theme": "purple", theme: "dark" },
};

const PLAIN: ThemeOptions = { app: "demo" };
const CARRY_OVER: ThemeOptions = { app: "demo", carryOverBareKey: true };
const COLOURED: ThemeOptions = { app: "demo", themeColor: COLOURS };
const BOTH: ThemeOptions = { app: "demo", themeColor: COLOURS, carryOverBareKey: true };

const VERSION_1_OPTIONS: Record<string, ThemeOptions> = {
  plain: PLAIN,
  "with the carry-over": CARRY_OVER,
  "with themeColor": COLOURED,
  "with themeColor and the carry-over": BOTH,
};

const OPTIONS: Record<string, ThemeOptions> = {
  ...VERSION_1_OPTIONS,
  "with colorSchemeMeta": { app: "demo", colorSchemeMeta: true },
  "with every option": { app: "demo", themeColor: COLOURS, carryOverBareKey: true, colorSchemeMeta: true },
};

function page(stored: Record<string, string>, systemDark: boolean) {
  localStorage.clear();
  for (const [key, value] of Object.entries(stored)) localStorage.setItem(key, value);
  delete root.dataset["theme"];
  document.head.innerHTML = '<meta name="theme-color" content="#000000" /><meta name="color-scheme" content="light" />';
  vi.stubGlobal("matchMedia", () => ({
    matches: systemDark,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}

function snapshot() {
  return {
    theme: root.dataset["theme"],
    meta: document.querySelector('meta[name="theme-color"]')?.getAttribute("content"),
    scheme: document.querySelector('meta[name="color-scheme"]')?.getAttribute("content"),
    stored: Object.fromEntries(Object.keys(localStorage).map((key) => [key, localStorage.getItem(key)])),
  };
}

function boot(options: ThemeOptions) {
  new Function(themeBootScript(options))();
  return snapshot();
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("the boot script", () => {
  for (const [optionsName, options] of Object.entries(OPTIONS)) {
    for (const [stateName, stored] of Object.entries(STATES)) {
      for (const systemDark of [false, true]) {
        it(`leaves what a fresh store leaves: ${optionsName}, ${stateName}, system ${systemDark ? "dark" : "light"}`, () => {
          page(stored, systemDark);
          const booted = boot(options);
          page(stored, systemDark);
          createThemeStore(options);
          expect(snapshot()).toEqual(booted);
        });
      }
    }
  }

  it("gives the values the contract names", () => {
    page({ theme: "dark" }, false);
    expect(boot(PLAIN)).toEqual({ theme: "light", meta: "#000000", scheme: "light", stored: { theme: "dark" } });
    page({ theme: "dark" }, false);
    expect(boot(CARRY_OVER)).toEqual({
      theme: "dark",
      meta: "#000000",
      scheme: "light",
      stored: { theme: "dark", "demo.theme": "dark" },
    });
    page({ "demo.theme": "system" }, true);
    expect(boot(COLOURED).meta).toBe(COLOURS.dark);
    page({ "demo.theme": "system" }, false);
    expect(boot(COLOURED).meta).toBe(COLOURS.light);
    page({}, true);
    expect(boot(COLOURED)).toEqual({ theme: "light", meta: COLOURS.light, scheme: "light", stored: {} });
    page({ "demo.theme": "system" }, false);
    expect(boot({ app: "demo", colorSchemeMeta: true }).scheme).toBe("light dark");
    page({ "demo.theme": "dark" }, false);
    expect(boot({ app: "demo", colorSchemeMeta: true }).scheme).toBe("dark");
    page({ "demo.theme": "system" }, true);
    expect(boot(BOTH).scheme).toBe("light");
  });

  it("gives light when storage throws, as the store does", () => {
    page({ "demo.theme": "dark" }, true);
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const options = BOTH;
    new Function(themeBootScript(options))();
    expect(root.dataset["theme"]).toBe("light");
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute("content")).toBe(COLOURS.light);
    delete root.dataset["theme"];
    createThemeStore(options);
    expect(root.dataset["theme"]).toBe("light");
  });

  it("runs where matchMedia is missing", () => {
    page({ "demo.theme": "system" }, true);
    vi.stubGlobal("matchMedia", undefined);
    expect(boot(COLOURED).meta).toBe(COLOURS.light);
  });

  it("is 1.0.0's script, byte for byte, for the options 1.0.0 had", () => {
    for (const [name, options] of Object.entries(VERSION_1_OPTIONS)) {
      expect(themeBootScript(options)).toMatchSnapshot(name);
    }
  });

  it("is plain ES5, with the key inserted as a string", () => {
    for (const options of Object.values(OPTIONS)) {
      const script = themeBootScript(options);
      expect(script).not.toMatch(/=>|\blet\b|\bconst\b|`|\?\.|\?\?|\bclass\b/);
      expect(script).toContain('localStorage.getItem("demo.theme")');
    }
  });

  it("skips a page without the color-scheme meta", () => {
    page({ "demo.theme": "dark" }, false);
    document.head.innerHTML = "";
    expect(() => boot({ app: "demo", colorSchemeMeta: true })).not.toThrow();
    expect(root.dataset["theme"]).toBe("dark");
  });

  it("reads the bare key and the metas only when asked", () => {
    expect(themeBootScript({ app: "demo" })).not.toMatch(/getItem\("theme"\)|theme-color|color-scheme|matchMedia/);
    expect(themeBootScript({ app: "demo", themeColor: COLOURS })).not.toContain('meta[name=\\"color-scheme\\"]');
    expect(themeBootScript({ app: "demo", colorSchemeMeta: true })).toContain('meta[name=\\"color-scheme\\"]');
    expect(themeBootScript({ app: "demo", carryOverBareKey: true })).toContain('localStorage.getItem("theme")');
    expect(themeBootScript({ app: "demo", themeColor: COLOURS })).toContain('meta[name=\\"theme-color\\"]');
  });

  it("refuses the options the store refuses", () => {
    expect(() => themeBootScript({ app: "Demo" })).toThrow(/app/);
    expect(() => themeBootScript({ app: "demo", themeColor: { light: "#fff", dark: "#000" } })).toThrow(/themeColor/);
  });
});

describe("themeBoot", () => {
  it("is a Vite plugin that puts the boot script in the head", () => {
    const options = { app: "demo", carryOverBareKey: true };
    const plugin = themeBoot(options);
    expect(plugin.name).toBe("libraries-theme-boot");
    const transform = plugin.transformIndexHtml as () => HtmlTagDescriptor[];
    expect(transform()).toEqual([{ tag: "script", children: themeBootScript(options), injectTo: "head" }]);
  });

  it("refuses a bad app name", () => {
    expect(() => themeBoot({ app: "theme key" })).toThrow(/app/);
  });
});
