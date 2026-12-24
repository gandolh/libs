// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createThemeStore, type Theme } from "./index.js";

const root = document.documentElement;
const setItem = Storage.prototype.setItem;
const COLOURS = { light: "#f4f5f8", dark: "#121418" };

function fakeSystem(dark: boolean) {
  const state = { dark };
  const listeners = new Set<() => void>();
  const list = {
    get matches() {
      return state.dark;
    },
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
  };
  vi.stubGlobal("matchMedia", (query: string) => {
    expect(query).toBe("(prefers-color-scheme: dark)");
    return list;
  });
  return {
    listeners,
    set(next: boolean) {
      state.dark = next;
      for (const listener of [...listeners]) listener();
    },
  };
}

function seed(stored: Record<string, string>): string[] {
  localStorage.clear();
  for (const [key, value] of Object.entries(stored)) localStorage.setItem(key, value);
  const writes: string[] = [];
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (this: Storage, key: string, value: string) {
    writes.push(key);
    setItem.call(this, key, value);
  });
  return writes;
}

const meta = (index = 0) => document.querySelectorAll('meta[name="theme-color"]')[index]?.getAttribute("content");
const scheme = () => document.querySelector('meta[name="color-scheme"]')?.getAttribute("content");

function otherTab(key: string | null, newValue: string | null) {
  if (key === null) localStorage.clear();
  else if (newValue === null) localStorage.removeItem(key);
  else setItem.call(localStorage, key, newValue);
  window.dispatchEvent(new StorageEvent("storage", { key, newValue, storageArea: localStorage }));
}

function forgetStores() {
  for (const [type, listener] of vi.mocked(window.addEventListener).mock.calls) {
    if (type === "storage") window.removeEventListener(type, listener);
  }
}

beforeEach(() => {
  localStorage.clear();
  delete root.dataset["theme"];
  document.head.innerHTML =
    '<meta name="theme-color" content="#000000" /><meta name="theme-color" content="#000000" media="print" />' +
    '<meta name="color-scheme" content="light" />';
  vi.spyOn(window, "addEventListener");
  fakeSystem(false);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  forgetStores();
  vi.restoreAllMocks();
});

describe("a new store", () => {
  it("is light on a first visit, even with the system dark, and writes nothing", () => {
    fakeSystem(true);
    const writes = seed({});
    const store = createThemeStore({ app: "demo", carryOverBareKey: true });
    expect(store.getTheme()).toBe("light");
    expect(root.dataset["theme"]).toBe("light");
    expect(writes).toEqual([]);
    expect(localStorage.length).toBe(0);
  });

  it("reads its own key and puts the choice on <html>", () => {
    for (const theme of ["light", "dark", "system"] as const) {
      const writes = seed({ "demo.theme": theme });
      expect(createThemeStore({ app: "demo" }).getTheme()).toBe(theme);
      expect(root.dataset["theme"]).toBe(theme);
      expect(writes).toEqual([]);
    }
  });

  it("takes its own key over the bare one", () => {
    const writes = seed({ "demo.theme": "light", theme: "dark" });
    expect(createThemeStore({ app: "demo", carryOverBareKey: true }).getTheme()).toBe("light");
    expect(writes).toEqual([]);
  });

  it("carries a valid bare value over once, writes only its own key, and leaves the bare key", () => {
    const writes = seed({ theme: "dark" });
    expect(createThemeStore({ app: "demo", carryOverBareKey: true }).getTheme()).toBe("dark");
    expect(writes).toEqual(["demo.theme"]);
    expect(localStorage.getItem("demo.theme")).toBe("dark");
    expect(localStorage.getItem("theme")).toBe("dark");

    localStorage.setItem("theme", "light");
    expect(createThemeStore({ app: "demo", carryOverBareKey: true }).getTheme()).toBe("dark");
    expect(localStorage.getItem("theme")).toBe("light");
  });

  it("carries over when its own key holds an unknown value", () => {
    const writes = seed({ "demo.theme": "purple", theme: "system" });
    expect(createThemeStore({ app: "demo", carryOverBareKey: true }).getTheme()).toBe("system");
    expect(writes).toEqual(["demo.theme"]);
  });

  it("reads an unknown value in either key as light, and writes nothing", () => {
    const writes = seed({ "demo.theme": "purple", theme: "purple" });
    expect(createThemeStore({ app: "demo", carryOverBareKey: true }).getTheme()).toBe("light");
    expect(writes).toEqual([]);
    expect(localStorage.getItem("demo.theme")).toBe("purple");
  });

  it("never reads the bare key unless asked", () => {
    const writes = seed({ theme: "dark" });
    expect(createThemeStore({ app: "demo" }).getTheme()).toBe("light");
    expect(createThemeStore({ app: "demo", carryOverBareKey: false }).getTheme()).toBe("light");
    expect(writes).toEqual([]);
    expect(localStorage.getItem("demo.theme")).toBeNull();
  });

  it("reads light and touches nothing with no window", () => {
    const writes = seed({ "demo.theme": "dark" });
    vi.stubGlobal("window", undefined);
    const store = createThemeStore({ app: "demo", themeColor: COLOURS, carryOverBareKey: true });
    expect(store.getTheme()).toBe("light");
    expect(root.dataset["theme"]).toBeUndefined();
    expect(meta()).toBe("#000000");
    expect(writes).toEqual([]);
  });

  it("works where matchMedia is missing", () => {
    vi.stubGlobal("matchMedia", undefined);
    seed({ "demo.theme": "system" });
    const store = createThemeStore({ app: "demo", themeColor: COLOURS });
    expect(meta()).toBe(COLOURS.light);
    const { result } = renderHook(() => store.useResolvedTheme());
    expect(result.current).toBe("light");
  });
});

describe("picking a theme", () => {
  it("writes <app>.theme, sets data-theme, tells subscribers, and leaves the bare key", () => {
    const writes = seed({ theme: "light" });
    const { getTheme, setTheme, subscribe } = createThemeStore({ app: "demo", carryOverBareKey: true });
    const heard: Theme[] = [];
    const stop = subscribe(() => heard.push(getTheme()));
    for (const theme of ["dark", "system", "light"] as const) {
      setTheme(theme);
      expect(root.dataset["theme"]).toBe(theme);
      expect(localStorage.getItem("demo.theme")).toBe(theme);
      expect(getTheme()).toBe(theme);
    }
    stop();
    setTheme("dark");
    expect(heard).toEqual(["dark", "system", "light"]);
    expect(localStorage.getItem("theme")).toBe("light");
    expect(new Set(writes)).toEqual(new Set(["demo.theme"]));
  });

  it("gives light when storage throws, and still applies a pick for the tab", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const store = createThemeStore({ app: "demo", carryOverBareKey: true });
    expect(store.getTheme()).toBe("light");
    expect(root.dataset["theme"]).toBe("light");
    store.setTheme("dark");
    expect(root.dataset["theme"]).toBe("dark");
    expect(store.getTheme()).toBe("dark");
  });

  it("gives light when only the carry-over's write throws", () => {
    seed({ theme: "dark" });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("full");
    });
    expect(createThemeStore({ app: "demo", carryOverBareKey: true }).getTheme()).toBe("light");
  });
});

describe("themeColor", () => {
  it("sets the first theme-color meta to the theme in force, on a pick", () => {
    const store = createThemeStore({ app: "demo", themeColor: COLOURS });
    expect(meta()).toBe(COLOURS.light);
    store.setTheme("dark");
    expect(meta()).toBe(COLOURS.dark);
    store.setTheme("light");
    expect(meta()).toBe(COLOURS.light);
    expect(meta(1)).toBe("#000000");
  });

  it("follows a system change while the choice is System, and only then", () => {
    const system = fakeSystem(false);
    const store = createThemeStore({ app: "demo", themeColor: COLOURS });
    store.setTheme("system");
    expect(meta()).toBe(COLOURS.light);
    system.set(true);
    expect(meta()).toBe(COLOURS.dark);
    system.set(false);
    expect(meta()).toBe(COLOURS.light);
    store.setTheme("light");
    system.set(true);
    expect(meta()).toBe(COLOURS.light);
    expect(root.dataset["theme"]).toBe("light");
  });

  it("is never touched without themeColor", () => {
    const system = fakeSystem(true);
    seed({ "demo.theme": "dark" });
    const store = createThemeStore({ app: "demo" });
    store.setTheme("system");
    system.set(false);
    expect(meta()).toBe("#000000");
    expect(system.listeners.size).toBe(0);
  });
});

describe("colorSchemeMeta", () => {
  it("sets the color-scheme meta when the store is made, for each saved choice", () => {
    for (const [stored, expected] of [
      [{}, "light"],
      [{ "demo.theme": "light" }, "light"],
      [{ "demo.theme": "dark" }, "dark"],
      [{ "demo.theme": "system" }, "light dark"],
    ] as const) {
      seed(stored);
      document.head.innerHTML = '<meta name="color-scheme" content="only light" />';
      createThemeStore({ app: "demo", colorSchemeMeta: true });
      expect(scheme()).toBe(expected);
    }
  });

  it("follows each pick: light, dark, and light dark for System", () => {
    const store = createThemeStore({ app: "demo", colorSchemeMeta: true });
    for (const [theme, expected] of [
      ["dark", "dark"],
      ["system", "light dark"],
      ["light", "light"],
    ] as const) {
      store.setTheme(theme);
      expect(scheme()).toBe(expected);
    }
  });

  it("stays light dark under System when the system changes", () => {
    for (const options of [
      { app: "demo", colorSchemeMeta: true },
      { app: "demo", colorSchemeMeta: true, themeColor: COLOURS },
    ]) {
      const system = fakeSystem(false);
      const store = createThemeStore(options);
      store.setTheme("system");
      system.set(true);
      expect(scheme()).toBe("light dark");
      system.set(false);
      expect(scheme()).toBe("light dark");
    }
  });

  it("is never touched without the option", () => {
    document.head.innerHTML = '<meta name="color-scheme" content="only light" />';
    seed({ "demo.theme": "dark" });
    const store = createThemeStore({ app: "demo", themeColor: COLOURS });
    store.setTheme("system");
    store.setTheme("light");
    expect(scheme()).toBe("only light");
  });

  it("raises no error on a page without the meta", () => {
    document.head.innerHTML = "";
    const store = createThemeStore({ app: "demo", colorSchemeMeta: true });
    expect(() => store.setTheme("dark")).not.toThrow();
    expect(root.dataset["theme"]).toBe("dark");
  });
});

describe("another tab", () => {
  const ALL = { app: "demo", themeColor: COLOURS, colorSchemeMeta: true, carryOverBareKey: true };

  function open(stored: Record<string, string>) {
    const writes = seed(stored);
    const store = createThemeStore(ALL);
    const heard: Theme[] = [];
    store.subscribe(() => heard.push(store.getTheme()));
    const shown = () => ({ theme: root.dataset["theme"], meta: meta(), scheme: scheme() });
    return { store, heard, writes, shown };
  }

  it("follows each pick made there: the attribute, both metas and the subscribers, with nothing written", () => {
    const { store, heard, writes, shown } = open({});
    otherTab("demo.theme", "dark");
    expect(store.getTheme()).toBe("dark");
    expect(shown()).toEqual({ theme: "dark", meta: COLOURS.dark, scheme: "dark" });
    otherTab("demo.theme", "system");
    expect(store.getTheme()).toBe("system");
    expect(shown()).toEqual({ theme: "system", meta: COLOURS.light, scheme: "light dark" });
    otherTab("demo.theme", "light");
    expect(store.getTheme()).toBe("light");
    expect(shown()).toEqual({ theme: "light", meta: COLOURS.light, scheme: "light" });
    expect(heard).toEqual(["dark", "system", "light"]);
    expect(writes).toEqual([]);
  });

  it("reads an unknown value as light and leaves it stored", () => {
    const { heard, writes, shown } = open({ "demo.theme": "dark" });
    otherTab("demo.theme", "purple");
    expect(shown()).toEqual({ theme: "light", meta: COLOURS.light, scheme: "light" });
    expect(heard).toEqual(["light"]);
    expect(writes).toEqual([]);
    expect(localStorage.getItem("demo.theme")).toBe("purple");
  });

  it("reads a removed choice as light, with no carry-over from the bare key", () => {
    const { heard, writes, shown } = open({ "demo.theme": "dark", theme: "dark" });
    otherTab("demo.theme", null);
    expect(shown()).toEqual({ theme: "light", meta: COLOURS.light, scheme: "light" });
    expect(heard).toEqual(["light"]);
    expect(writes).toEqual([]);
    expect(localStorage.getItem("demo.theme")).toBeNull();
  });

  it("goes back to light when the storage is cleared", () => {
    const { heard, writes, shown } = open({ "demo.theme": "dark" });
    otherTab(null, null);
    expect(shown()).toEqual({ theme: "light", meta: COLOURS.light, scheme: "light" });
    expect(heard).toEqual(["light"]);
    expect(writes).toEqual([]);
  });

  it("ignores the bare key and another app's key", () => {
    const { heard, writes, shown } = open({ "demo.theme": "dark" });
    otherTab("theme", "light");
    otherTab("other.theme", "system");
    expect(shown()).toEqual({ theme: "dark", meta: COLOURS.dark, scheme: "dark" });
    expect(heard).toEqual([]);
    expect(writes).toEqual([]);
  });

  it("keeps a pick that storage refused when another key changes", () => {
    seed({});
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("full");
    });
    const store = createThemeStore({ app: "demo" });
    store.setTheme("dark");
    otherTab("theme", "light");
    otherTab("other.theme", "light");
    expect(store.getTheme()).toBe("dark");
    expect(root.dataset["theme"]).toBe("dark");
  });

  it("keeps its choice when a frame of the same tab clears the session storage", () => {
    const { store, heard } = open({ "demo.theme": "dark" });
    window.dispatchEvent(new StorageEvent("storage", { key: null, storageArea: sessionStorage }));
    expect(store.getTheme()).toBe("dark");
    expect(heard).toEqual([]);
  });

  it("does nothing for the value it already shows", () => {
    const { heard, writes } = open({});
    otherTab("demo.theme", "light");
    expect(heard).toEqual([]);
    otherTab("demo.theme", "dark");
    otherTab("demo.theme", "dark");
    expect(heard).toEqual(["dark"]);
    expect(writes).toEqual([]);
  });

  it("re-renders both hooks", () => {
    fakeSystem(true);
    const { store } = open({});
    const { result } = renderHook(() => [store.useTheme(), store.useResolvedTheme()]);
    expect(result.current).toEqual(["light", "light"]);
    act(() => otherTab("demo.theme", "system"));
    expect(result.current).toEqual(["system", "dark"]);
    act(() => otherTab("demo.theme", "light"));
    expect(result.current).toEqual(["light", "light"]);
  });

  it("isn't followed where window has no addEventListener, and a pick still applies", () => {
    seed({ "demo.theme": "dark" });
    vi.stubGlobal("window", {});
    const store = createThemeStore(ALL);
    expect(store.getTheme()).toBe("dark");
    store.setTheme("light");
    expect(root.dataset["theme"]).toBe("light");
    expect(localStorage.getItem("demo.theme")).toBe("light");
  });
});

describe("the hooks", () => {
  it("useTheme re-renders on a pick", () => {
    const store = createThemeStore({ app: "demo" });
    const { result } = renderHook(() => store.useTheme());
    expect(result.current).toBe("light");
    act(() => store.setTheme("system"));
    expect(result.current).toBe("system");
  });

  it("useResolvedTheme follows a pick and, under System, the system", () => {
    const system = fakeSystem(false);
    const store = createThemeStore({ app: "demo" });
    const { result, unmount } = renderHook(() => store.useResolvedTheme());
    expect(result.current).toBe("light");
    act(() => store.setTheme("dark"));
    expect(result.current).toBe("dark");
    act(() => store.setTheme("system"));
    expect(result.current).toBe("light");
    act(() => system.set(true));
    expect(result.current).toBe("dark");
    act(() => store.setTheme("light"));
    expect(result.current).toBe("light");
    unmount();
    expect(system.listeners.size).toBe(0);
  });
});

describe("the options", () => {
  it("refuse an app name that would not make a clean key", () => {
    for (const app of ["", "Demo", "-demo", "demo.app", "de mo", "démo", "demo/"]) {
      expect(() => createThemeStore({ app })).toThrow(/app/);
    }
    expect(() => createThemeStore({ app: "ro-housing2" })).not.toThrow();
  });

  it("refuse a theme colour that is not #rrggbb", () => {
    for (const themeColor of [
      { light: "#fff", dark: "#000000" },
      { light: "#ffffff", dark: "black" },
      { light: "#12345g", dark: "#000000" },
      { light: "#ffffff ", dark: "#000000" },
    ]) {
      expect(() => createThemeStore({ app: "demo", themeColor })).toThrow(/themeColor/);
    }
  });
});
