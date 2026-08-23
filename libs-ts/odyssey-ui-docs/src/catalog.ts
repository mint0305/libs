import source from "./catalog.json";

export type OdysseyPlatform = "mobile" | "desktop";
export type OdysseyComponentStatus = "experimental" | "beta" | "stable" | "deprecated";

export interface OdysseyCatalogItem {
  accessibility: string[];
  api: string[];
  category: "general" | "forms" | "navigation" | "feedback" | "overlay" | "layout";
  demoIds: string[];
  docId: string;
  name: string;
  platforms: OdysseyPlatform[];
  status: OdysseyComponentStatus;
  title: string;
  since: string;
  parts: string[];
  variants: string[];
  states: string[];
  tokens: string[];
  migration?: string;
}

export function defineOdysseyCatalog(items: OdysseyCatalogItem[]): readonly OdysseyCatalogItem[] {
  const names = new Set<string>();
  const demos = new Set<string>();
  for (const item of items) {
    if (names.has(item.name)) throw new Error(`Duplicate Odyssey component: ${item.name}`);
    names.add(item.name);
    for (const demoId of item.demoIds) {
      if (demos.has(demoId)) throw new Error(`Duplicate Odyssey demo: ${demoId}`);
      demos.add(demoId);
    }
  }
  return items;
}

type CatalogSourceItem = Omit<OdysseyCatalogItem, "since" | "parts" | "variants" | "states" | "tokens">;
const anatomy: Record<string, string[]> = {
  button: ["button"],
  card: ["card", "card-header", "card-title", "card-description", "card-action", "card-content", "card-footer"],
  stack: ["stack"],
  input: ["input", "textarea"],
  field: ["field-set", "field-legend", "field-group", "field", "field-label", "field-content", "field-description", "field-error"],
  checkbox: ["checkbox", "checkbox-indicator"],
  "radio-group": ["radio-group", "radio-group-item", "radio-group-indicator"],
  switch: ["switch", "switch-thumb"],
  select: ["select", "select-trigger", "select-value", "select-content", "select-list", "select-item"],
  dialog: [
    "dialog",
    "dialog-trigger",
    "dialog-overlay",
    "dialog-content",
    "dialog-header",
    "dialog-footer",
    "dialog-title",
    "dialog-description",
    "dialog-close",
  ],
  popover: ["popover", "popover-trigger", "popover-positioner", "popover-content", "popover-arrow"],
  "dropdown-menu": [
    "dropdown-menu-trigger",
    "dropdown-menu-positioner",
    "dropdown-menu-content",
    "dropdown-menu-item",
    "dropdown-menu-separator",
    "dropdown-menu-radio-group",
    "dropdown-menu-radio-item",
  ],
  tooltip: ["tooltip", "tooltip-trigger", "tooltip-positioner", "tooltip-content"],
  tabs: ["tabs", "tabs-list", "tabs-tab", "tabs-indicator", "tabs-panel"],
  toast: ["toast"],
  alert: ["alert", "alert-title", "alert-description", "alert-action"],
  slider: ["slider", "slider-label", "slider-value", "slider-control", "slider-track", "slider-indicator", "slider-thumb"],
  drawer: [
    "drawer-trigger",
    "drawer-backdrop",
    "drawer-viewport",
    "drawer-popup",
    "drawer-header",
    "drawer-title",
    "drawer-description",
    "drawer-body",
    "drawer-close",
  ],
  "alert-dialog": [
    "alert-dialog-trigger",
    "alert-dialog-backdrop",
    "alert-dialog-popup",
    "alert-dialog-title",
    "alert-dialog-description",
    "alert-dialog-footer",
    "alert-dialog-close",
  ],
};

export const odysseyCatalog = defineOdysseyCatalog(
  (source as CatalogSourceItem[]).map((item) => ({
    ...item,
    since: ["alert", "slider", "drawer", "alert-dialog", "dropdown-menu"].includes(item.name) ? "0.6.0" : item.name === "field" ? "0.3.0" : "0.1.0",
    parts: anatomy[item.name] ?? [item.name],
    variants: item.name === "button" ? ["solid", "outline", "ghost"] : [],
    states: item.accessibility.length > 0 ? ["default", "disabled", "focus-visible"] : ["default"],
    tokens:
      item.name === "button"
        ? ["--od-button-radius", "--od-button-font-weight"]
        : item.name === "card"
          ? ["--od-card-radius", "--od-card-shadow", "--od-card-gap"]
          : item.name === "dialog"
            ? ["--od-dialog-radius", "--od-dialog-max-width"]
            : [],
    migration: ["dialog", "popover", "select", "tabs", "tooltip", "checkbox", "radio-group", "switch"].includes(item.name)
      ? "1-getting-started/v0-3-migration"
      : item.name === "card"
        ? "1-getting-started/v0-4-migration"
        : undefined,
  })),
);

export const odysseyCatalogByDemoId = new Map(odysseyCatalog.flatMap((item) => item.demoIds.map((demoId) => [demoId, item] as const)));
