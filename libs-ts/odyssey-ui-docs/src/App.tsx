import { defaultDocId, docAssets, docPaths, docRoutes, docs, homeDocId, navbar, navTree, siteConfig } from "libs:docs";
import { type DocsCatalog, type NavNode, useDocsRuntime } from "@libs/docs/headless";
import {
  Button,
  type OdysseyColorScheme,
  type OdysseyDensity,
  type OdysseyPresetName,
  OdysseyProvider,
  Select,
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectList,
  SelectPortal,
  SelectPositioner,
  SelectTrigger,
  SelectValue,
  Stack,
  Switch,
  SwitchThumb,
  ToastProvider,
} from "@libs/odyssey-ui";
import { MDXProvider } from "@mdx-js/react";
import { lazy, Suspense, useMemo, useState } from "react";
import { odysseyCatalog } from "./catalog";
import { ApiTable } from "./components/ApiTable";
import { ComponentDemo } from "./components/ComponentDemo";
import { TokenTable } from "./components/TokenTable";
import type { docsPrimaryOptions, docsRadiusOptions } from "./theme-options";

const docsCatalog: DocsCatalog = { defaultDocId, docAssets, docPaths, docRoutes, docs, homeDocId, navbar, navTree, siteConfig };

function flattenNodes(nodes: NavNode[]): NavNode[] {
  return nodes.flatMap((node) => (node.type === "doc" ? [node] : flattenNodes(node.children ?? [])));
}

function DocsSelect({
  label,
  onChange,
  options,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  options: Array<[string, string]>;
  value: string;
}) {
  return (
    <Select value={value} onValueChange={(next) => next && onChange(next as string)}>
      <SelectTrigger aria-label={label}>
        <SelectValue />
        <SelectIcon />
      </SelectTrigger>
      <SelectPortal>
        <SelectPositioner>
          <SelectContent>
            <SelectList>
              {options.map(([optionLabel, optionValue]) => (
                <SelectItem key={optionValue} value={optionValue}>
                  <SelectItemIndicator />
                  <SelectItemText>{optionLabel}</SelectItemText>
                </SelectItem>
              ))}
            </SelectList>
          </SelectContent>
        </SelectPositioner>
      </SelectPortal>
    </Select>
  );
}

export function App() {
  const runtime = useDocsRuntime(docsCatalog);
  const [dark, setDark] = useState(false);
  const [compact, setCompact] = useState(false);
  const [preset, setPreset] = useState<OdysseyPresetName>("default");
  const [radius, setRadius] = useState<keyof typeof docsRadiusOptions>("default");
  const [primary, setPrimary] = useState<keyof typeof docsPrimaryOptions>("default");
  const colorScheme: OdysseyColorScheme = dark ? "dark" : "light";
  const density: OdysseyDensity = compact ? "compact" : "comfortable";
  const Document = useMemo(() => (runtime.activeDoc?.loader ? lazy(runtime.activeDoc.loader) : null), [runtime.activeDoc]);
  const componentMeta = odysseyCatalog.find((item) => item.docId === runtime.activeDoc?.id);

  return (
    <OdysseyProvider className="docs-root" colorScheme={colorScheme} data-docs-primary={primary} data-docs-radius={radius} density={density} preset={preset}>
      <ToastProvider>
        <header className="docs-header">
          <Button variant="ghost" className="brand" onClick={() => runtime.selectDoc(homeDocId ?? defaultDocId ?? "")}>
            Odyssey UI <span>v0.5</span>
          </Button>
          <nav className="docs-navbar" aria-label="主导航">
            {navbar.map((item) => (
              <Button
                key={item.docId}
                size="sm"
                variant={runtime.activeNavbarItem?.docId === item.docId ? "solid" : "ghost"}
                onClick={() => runtime.selectDoc(item.docId)}
              >
                {item.label}
              </Button>
            ))}
          </nav>
          <Stack className="docs-customizer" direction="row" gap={2} align="center">
            <DocsSelect
              label="Theme"
              value={preset}
              onChange={(value) => setPreset(value)}
              options={[
                ["Default", "default"],
                ["shadcn", "shadcn"],
                ["Ant Design", "ant-design"],
                ["Material UI", "material-ui"],
              ]}
            />
            <DocsSelect
              label="Radius"
              value={radius}
              onChange={(value) => setRadius(value as keyof typeof docsRadiusOptions)}
              options={[
                ["默认", "default"],
                ["0", "none"],
                ["4px", "small"],
                ["8px", "medium"],
                ["12px", "large"],
                ["16px", "full"],
              ]}
            />
            <DocsSelect
              label="Primary color"
              value={primary}
              onChange={(value) => setPrimary(value as keyof typeof docsPrimaryOptions)}
              options={[
                ["跟随主题", "default"],
                ["Blue", "blue"],
                ["Indigo", "indigo"],
                ["Emerald", "emerald"],
                ["Orange", "orange"],
                ["Rose", "rose"],
              ]}
            />
            <span className="docs-toggle">
              <Switch aria-label="Compact" checked={compact} onCheckedChange={setCompact}>
                <SwitchThumb />
              </Switch>
              <span>Compact</span>
            </span>
            <span className="docs-toggle">
              <Switch aria-label="Dark" checked={dark} onCheckedChange={setDark}>
                <SwitchThumb />
              </Switch>
              <span>Dark</span>
            </span>
          </Stack>
        </header>
        <div className="docs-layout">
          <aside className="docs-sidebar" aria-label="文档导航">
            {flattenNodes(runtime.sidebarTree).map((node) => (
              <button
                type="button"
                className={node.docId === runtime.activeDocId ? "active" : ""}
                key={node.key}
                onClick={() => runtime.selectDoc(node.docId ?? node.key)}
              >
                {node.label}
              </button>
            ))}
          </aside>
          <main className="docs-main">
            <article className="docs-article">
              {componentMeta && (
                <div className="component-meta">
                  <span>{componentMeta.status}</span>
                  {componentMeta.platforms.map((platform) => (
                    <span key={platform}>{platform}</span>
                  ))}
                  {componentMeta.accessibility.length > 0 && <span>a11y ready</span>}
                </div>
              )}
              {Document ? (
                <MDXProvider components={{ ApiTable, ComponentDemo, TokenTable }}>
                  <Suspense fallback={<p>正在加载文档…</p>}>
                    <Document />
                  </Suspense>
                </MDXProvider>
              ) : (
                <pre>{runtime.activeDoc?.content}</pre>
              )}
              <nav className="docs-pagination" aria-label="文档分页">
                {runtime.pagination.previous && (
                  <Button onClick={() => runtime.selectDoc(runtime.pagination.previous?.docId ?? "")}>← {runtime.pagination.previous.label}</Button>
                )}
                {runtime.pagination.next && (
                  <Button onClick={() => runtime.selectDoc(runtime.pagination.next?.docId ?? "")}>{runtime.pagination.next.label} →</Button>
                )}
              </nav>
            </article>
          </main>
          <aside className="docs-outline" aria-label="本页目录">
            {runtime.activeDoc?.outline.map((item) => (
              <a key={item.id} href={`#${item.id}`} style={{ paddingLeft: `${Math.max(0, item.depth - 2)}rem` }}>
                {item.text}
              </a>
            ))}
          </aside>
        </div>
      </ToastProvider>
    </OdysseyProvider>
  );
}
