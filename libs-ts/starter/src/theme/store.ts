import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { APP_THEME_STORAGE_KEY, getSafeLocalStorage } from "./storage";
import type { AppTheme, ThemePresetName } from "./types";

const ALL_PRESETS: ThemePresetName[] = [
  "default",
  "dark",
  "cartoon",
  "geek",
  "illustration",
  "mui",
  "shadcn",
  "bootstrap",
  "glass",
  "blossom",
  "serene",
  "v4",
  "lark",
];

export const useAppThemeStore = create<AppTheme>()(
  persist(
    (set, get) => ({
      compact: false,
      happyWork: true,
      preset: "default",
      availablePresets: ALL_PRESETS,
      _defaultsApplied: false,
      setCompact: (compact) => set({ compact }),
      toggleCompact: () => set((state) => ({ compact: !state.compact })),
      setHappyWork: (happyWork) => set({ happyWork }),
      toggleHappyWork: () => set((state) => ({ happyWork: !state.happyWork })),
      setPreset: (preset) => set({ preset }),
      setAvailablePresets: (availablePresets) => set({ availablePresets }),
      applyDefaults: (defaults) => {
        if (get()._defaultsApplied) return;
        const hasPersistedData = getSafeLocalStorage().getItem(APP_THEME_STORAGE_KEY) !== null;
        if (!hasPersistedData) {
          set(defaults);
        }
        set({ _defaultsApplied: true });
      },
    }),
    {
      name: APP_THEME_STORAGE_KEY,
      storage: createJSONStorage(getSafeLocalStorage),
      partialize: ({ compact, happyWork, preset, availablePresets }) => ({ compact, happyWork, preset, availablePresets }),
    },
  ),
);
