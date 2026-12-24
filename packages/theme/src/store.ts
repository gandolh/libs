import { useSyncExternalStore } from "react";

import {
  COLOR_SCHEME_META,
  DARK_QUERY,
  isTheme,
  LEGACY_THEME_KEY,
  settingsFrom,
  THEME_COLOR_META,
  type ResolvedTheme,
  type Settings,
  type Theme,
  type ThemeOptions,
} from "./options.js";

/** One app's theme. The methods are closures, so they may be destructured. */
export interface ThemeStore {
  /** The theme the user picked. */
  getTheme(): Theme;
  /** Applies a theme to `<html data-theme>`, keeps it under `<app>.theme`, and tells every subscriber. */
  setTheme(theme: Theme): void;
  /** Calls the listener after every `setTheme` and every pick in another tab; returns the function that stops it. */
  subscribe(listener: () => void): () => void;
  /** The theme the user picked, re-rendering when it changes. */
  useTheme(): Theme;
  /** The theme in force, re-rendering on a pick and, under System, on a `prefers-color-scheme` change. */
  useResolvedTheme(): ResolvedTheme;
}

function readLegacyTheme(): Theme | null {
  const value = localStorage.getItem(LEGACY_THEME_KEY);
  return isTheme(value) ? value : null;
}

function saved({ key, carryOverBareKey }: Settings): Theme {
  try {
    const value = localStorage.getItem(key);
    if (isTheme(value)) return value;
    const legacy = carryOverBareKey ? readLegacyTheme() : null;
    if (legacy === null) return "light";
    localStorage.setItem(key, legacy);
    return legacy;
  } catch {
    return "light";
  }
}

function remember(key: string, theme: Theme): boolean {
  try {
    localStorage.setItem(key, theme);
    return true;
  } catch {
    return false;
  }
}

function lightOnTheServer(): "light" {
  return "light";
}

/**
 * Creates the app's theme store. In a browser it reads the saved choice at once (light on a first visit, or when
 * storage throws), sets `<html data-theme>` and the theme-color and color-scheme metas to match, and writes storage
 * only for a carry-over. From then on it follows a pick made in another tab of the app. With no `window` it reads light
 * and touches nothing.
 */
export function createThemeStore(options: ThemeOptions): ThemeStore {
  const settings = settingsFrom(options);
  const browser = typeof window !== "undefined";
  const system = browser && typeof matchMedia === "function" ? matchMedia(DARK_QUERY) : null;
  const listeners = new Set<() => void>();
  let current: Theme = browser ? saved(settings) : "light";

  function getTheme(): Theme {
    return current;
  }

  function resolved(): ResolvedTheme {
    return current === "dark" || (current === "system" && system?.matches === true) ? "dark" : "light";
  }

  function apply(): void {
    document.documentElement.dataset.theme = current;
    if (settings.colorSchemeMeta) {
      document.querySelector(COLOR_SCHEME_META)?.setAttribute("content", current === "system" ? "light dark" : current);
    }
    const colours = settings.themeColor;
    if (colours === null) return;
    const meta = document.querySelector(THEME_COLOR_META);
    meta?.setAttribute("content", resolved() === "dark" ? colours.dark : colours.light);
  }

  function setTheme(theme: Theme): void {
    current = theme;
    apply();
    remember(settings.key, theme);
    for (const listener of listeners) listener();
  }

  function followOtherTabs({ key }: StorageEvent): void {
    if (key !== null && key !== settings.key) return;
    const theme = saved({ ...settings, carryOverBareKey: false });
    if (theme === current) return;
    current = theme;
    apply();
    for (const listener of listeners) listener();
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  function subscribeResolved(listener: () => void): () => void {
    const stop = subscribe(listener);
    system?.addEventListener("change", listener);
    return () => {
      stop();
      system?.removeEventListener("change", listener);
    };
  }

  function useTheme(): Theme {
    return useSyncExternalStore(subscribe, getTheme, lightOnTheServer);
  }

  function useResolvedTheme(): ResolvedTheme {
    return useSyncExternalStore(subscribeResolved, resolved, lightOnTheServer);
  }

  if (browser) {
    apply();
    if (settings.themeColor !== null) system?.addEventListener("change", apply);
    if (typeof window.addEventListener === "function") window.addEventListener("storage", followOtherTabs);
  }

  return { getTheme, setTheme, subscribe, useTheme, useResolvedTheme };
}
