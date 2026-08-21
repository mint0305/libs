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
  card: ["card"],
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
  tooltip: ["tooltip", "tooltip-trigger", "tooltip-positioner", "tooltip-content"],
  tabs: ["tabs", "tabs-list", "tabs-tab", "tabs-indicator", "tabs-panel"],
  toast: ["toast"],
};

export const odysseyCatalog = defineOdysseyCatalog(
  (source as CatalogSourceItem[]).map((item) => ({
    ...item,
    since: item.name === "field" ? "0.3.0" : "0.1.0",
    parts: anatomy[item.name] ?? [item.name],
    variants: item.name === "button" ? ["solid", "outline", "ghost"] : [],
    states: item.accessibility.length > 0 ? ["default", "disabled", "focus-visible"] : ["default"],
    tokens:
      item.name === "button"
        ? ["--od-button-radius", "--od-button-font-weight"]
        : item.name === "dialog"
          ? ["--od-dialog-radius", "--od-dialog-max-width"]
          : [],
    migration: ["dialog", "popover", "select", "tabs", "tooltip", "checkbox", "radio-group", "switch"].includes(item.name)
      ? "1-getting-started/v0-3-migration"
      : undefined,
  })),
);

export const odysseyCatalogByDemoId = new Map(odysseyCatalog.flatMap((item) => item.demoIds.map((demoId) => [demoId, item] as const)));
