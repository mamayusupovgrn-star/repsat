import { THEME_STORAGE_KEY } from "./storage/storage-schema";

export type ThemePreference = "auto" | "light" | "dark";

const darkQuery =
  typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;

export function loadThemePreference(): ThemePreference {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === "light" || value === "dark" ? value : "auto";
  } catch {
    return "auto";
  }
}

/** Sets <html data-theme>, which the night tokens in tokens.css key off. */
export function applyTheme(preference: ThemePreference): void {
  const dark = preference === "dark" || (preference === "auto" && darkQuery?.matches === true);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

export function saveThemePreference(preference: ThemePreference): void {
  try {
    if (preference === "auto") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Storage blocked (private mode): the choice still applies for this visit.
  }
  applyTheme(preference);
}

/** Flips light and dark. Landing on what the device already shows means following the device again. */
export function toggleTheme(): void {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  const device = darkQuery?.matches === true ? "dark" : "light";
  saveThemePreference(next === device ? "auto" : next);
}

/** Run once at startup: apply the saved choice and follow the device while on Auto. */
export function startTheme(): void {
  applyTheme(loadThemePreference());
  darkQuery?.addEventListener("change", () => applyTheme(loadThemePreference()));
}
