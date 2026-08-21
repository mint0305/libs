import { defaultDocId, docAssets, docPaths, docRoutes, docs, homeDocId, navbar, navTree, siteConfig } from "libs:docs";
import { type DocsCatalog, type NavNode, useDocsRuntime } from "@libs/docs/headless";
import {
  Button,
  type OdysseyDensity,
  type OdysseyPreset,
  OdysseyProvider,
  type OdysseyTheme,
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
  ToastProvider,
} from "@libs/odyssey-ui";
import { MDXProvider } from "@mdx-js/react";
import { lazy, Suspense, useMemo, useState } from "react";
import { odysseyCatalog } from "./catalog";
import { ApiTable } from "./components/ApiTable";
import { ComponentDemo } from "./components/ComponentDemo";
import { TokenTable } from "./components/TokenTable";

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
  const [theme, setTheme] = useState<OdysseyTheme>("system");
  const [density, setDensity] = useState<OdysseyDensity>("comfortable");
  const [preset, setPreset] = useState<OdysseyPreset>("balanced");
  const Document = useMemo(() => (runtime.activeDoc?.loader ? lazy(runtime.activeDoc.loader) : null), [runtime.activeDoc]);
  const componentMeta = odysseyCatalog.find((item) => item.docId === runtime.activeDoc?.id);

  return (
    <OdysseyProvider className="docs-root" density={density} preset={preset} theme={theme}>
      <ToastProvider>
        <header className="docs-header">
          <Button variant="ghost" className="brand" onClick={() => runtime.selectDoc(homeDocId ?? defaultDocId ?? "")}>
            Odyssey UI <span>v0.3</span>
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
          <Stack direction="row" gap={2} align="center">
            <DocsSelect
              label="密度"
              value={density}
              onChange={(value) => setDensity(value as OdysseyDensity)}
              options={[
                ["舒适", "comfortable"],
                ["紧凑", "compact"],
              ]}
            />
            <DocsSelect
              label="预设"
              value={preset}
              onChange={(value) => setPreset(value as OdysseyPreset)}
              options={[
                ["平衡", "balanced"],
                ["柔和", "soft"],
                ["锐利", "sharp"],
              ]}
            />
            <DocsSelect
              label="主题"
              value={theme}
              onChange={(value) => setTheme(value as OdysseyTheme)}
              options={[
                ["跟随系统", "system"],
                ["浅色", "light"],
                ["深色", "dark"],
              ]}
            />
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
