import type { StateStorage } from "zustand/middleware";

export const APP_THEME_STORAGE_KEY = "ops:ui:theme-prefs";

export const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

export const getSafeLocalStorage = (): StateStorage => {
  if (typeof window === "undefined") {
    return noopStorage;
  }

  try {
    const localStorage = window.localStorage;
    if (!localStorage) {
      return noopStorage;
    }

    const testKey = `${APP_THEME_STORAGE_KEY}:test`;
    localStorage.setItem(testKey, testKey);
    localStorage.removeItem(testKey);
    return localStorage;
  } catch {
    return noopStorage;
  }
};

export const getSystemDarkMode = () => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches;
};
