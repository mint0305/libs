import { beforeEach, describe, expect, it } from "vitest";
import { APP_THEME_STORAGE_KEY, getSafeLocalStorage } from "./storage";
import { useAppThemeStore } from "./store";

describe("useAppThemeStore", () => {
  beforeEach(() => {
    useAppThemeStore.setState({
      compact: false,
      preset: "default",
      availablePresets: ["default", "dark", "cartoon", "mui"],
      _defaultsApplied: false,
    });
    localStorage.removeItem(APP_THEME_STORAGE_KEY);
  });

  describe("setPreset", () => {
    it("setPreset updates preset value", () => {
      useAppThemeStore.getState().setPreset("dark");
      expect(useAppThemeStore.getState().preset).toBe("dark");
    });
  });

  describe("setCompact / toggleCompact", () => {
    it("setCompact updates compact value", () => {
      useAppThemeStore.getState().setCompact(true);
      expect(useAppThemeStore.getState().compact).toBe(true);
    });

    it("toggleCompact flips compact value", () => {
      useAppThemeStore.getState().toggleCompact();
      expect(useAppThemeStore.getState().compact).toBe(true);
    });
  });

  describe("availablePresets", () => {
    it("defaults to all presets", () => {
      expect(useAppThemeStore.getState().availablePresets).toEqual(["default", "dark", "cartoon", "mui"]);
    });

    it("setAvailablePresets updates the list", () => {
      useAppThemeStore.getState().setAvailablePresets(["default", "dark"]);
      expect(useAppThemeStore.getState().availablePresets).toEqual(["default", "dark"]);
    });
  });

  describe("applyDefaults", () => {
    it("applies defaults when no persisted data exists", () => {
      useAppThemeStore.getState().applyDefaults({ compact: true, preset: "cartoon" });
      expect(useAppThemeStore.getState().compact).toBe(true);
      expect(useAppThemeStore.getState().preset).toBe("cartoon");
      expect(useAppThemeStore.getState()._defaultsApplied).toBe(true);
    });

    it("skips defaults when persisted data exists", () => {
      // simulate state already being hydrated from previous persisted data
      useAppThemeStore.setState({ compact: true, _defaultsApplied: false });
      const ls = getSafeLocalStorage();
      ls.setItem(APP_THEME_STORAGE_KEY, JSON.stringify({ state: { compact: true } }));
      useAppThemeStore.getState().applyDefaults({ compact: false });
      // defaults should NOT be applied; existing state preserved
      expect(useAppThemeStore.getState().compact).toBe(true);
    });

    it("does not apply twice (guard flag)", () => {
      useAppThemeStore.getState().applyDefaults({ compact: true });
      useAppThemeStore.setState({ compact: false });
      useAppThemeStore.getState().applyDefaults({ compact: true });
      expect(useAppThemeStore.getState().compact).toBe(false);
    });
  });

  describe("partialize", () => {
    it("only serializes compact, preset, availablePresets", () => {
      useAppThemeStore.setState({ compact: true, preset: "dark", availablePresets: ["default", "dark"], _defaultsApplied: true });

      const stored = localStorage.getItem(APP_THEME_STORAGE_KEY);
      expect(stored).toBeTruthy();
      const parsed = JSON.parse(stored!);
      expect(parsed.state).toHaveProperty("compact");
      expect(parsed.state).toHaveProperty("preset");
      expect(parsed.state).toHaveProperty("availablePresets");
      expect(parsed.state).not.toHaveProperty("_defaultsApplied");
    });
  });
});
