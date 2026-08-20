import { ProgressProvider } from "@bprogress/react";
import { DEFAULT_THEME_PRESET, ThemedConfigProvider, ThemeProvider } from "@libs/starter";
import { FloatButton, Layout, Watermark } from "@libs/ui";
import type { ReactNode } from "react";
import { useCallback, useEffect, useMemo, useRef, useState, useDeferredValue } from "react";
import { createDocHref, readDocLocation } from "../docs/links";
import { findNavbarItemForDoc, getDocBreadcrumbs, getDocPagination, getSidebarTreeForNavbarItem } from "../docs/navigation";
import type { DocRecord, NavbarItem, NavNode } from "../docs/types";
import { useActiveHeading } from "../hooks/useActiveHeading";
import { DocContent } from "./DocContent";
import { DocHeader } from "./DocHeader";
import { DocPagination } from "./DocPagination";
import { DocProgressBar } from "./DocProgressBar";
import { DocsAppHeader } from "./DocsAppHeader";
import { DocsAppOutline } from "./DocsAppOutline";
import { DocsAppSidebar } from "./DocsAppSidebar";
import "./DocsApp.css";

const { Content } = Layout;

export interface DocsCatalog {
  defaultDocId: string | undefined;
  docAssets: Record<string, string>;
  docPaths: Record<string, string>;
  docRoutes: Record<string, string>;
  docs: DocRecord[];
  homeDocId?: string;
  navbar: NavbarItem[];
  navTree: NavNode[];
  siteConfig: {
    basePath: string;
    docsDir: string;
    subtitle?: string;
    title: string;
  };
}

export interface DocsAppProps {
  brand?: string;
  catalog: DocsCatalog;
  defaultTitle?: string;
  headerActions?: ReactNode;
  onLogout?: () => Promise<unknown>;
  hideBreadcrumbs?: boolean;
  username?: string;
  watermarkContent?: string | string[];
}

function getBasePath(catalog: DocsCatalog): string {
  return catalog.siteConfig.basePath;
}

function getMainElement(): HTMLElement | undefined {
  return document.querySelector(".app-main") ?? undefined;
}

function scrollMainToTop() {
  getMainElement()?.scrollTo({ top: 0, behavior: "smooth" });
}

function scrollMainToHash(hash: string): boolean {
  const decodedHash = decodeURIComponent(hash);
  const element = document.getElementById(decodedHash);
  const main = getMainElement();
  if (!element || !main) return false;
  const targetTop = element.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop - 24;
  main.scrollTo({ top: Math.max(targetTop, 0), behavior: "smooth" });
  return true;
}

function deferScroll(scroll: () => void) {
  requestAnimationFrame(() => {
    requestAnimationFrame(scroll);
  });
}

function waitForContentImages(callback: () => void) {
  const images = Array.from(document.querySelectorAll<HTMLImageElement>(".doc-content img")).filter((image) => !image.complete);
  if (images.length === 0) {
    return;
  }

  let pendingCount = images.length;
  const handleImageDone = () => {
    pendingCount -= 1;
    if (pendingCount === 0) {
      callback();
    }
  };

  for (const image of images) {
    image.addEventListener("load", handleImageDone, { once: true });
    image.addEventListener("error", handleImageDone, { once: true });
  }
}

type ScrollTarget =
  | {
      type: "hash";
      hash: string;
    }
  | {
      type: "top";
    };

interface PendingScroll {
  docId: string;
  target: ScrollTarget;
}

function scrollMainToTarget(target: ScrollTarget) {
  if (target.type === "hash") {
    scrollMainToHash(target.hash);
    return;
  }

  scrollMainToTop();
}

export function DocsApp({ brand, catalog, defaultTitle, headerActions, onLogout, hideBreadcrumbs = false, username, watermarkContent }: DocsAppProps) {
  const docsById = useMemo(() => new Map(catalog.docs.map((doc) => [doc.id, doc])), [catalog.docs]);
  const initialLocation = useMemo(
    () => readDocLocation(window.location.pathname, window.location.hash, catalog.docRoutes, catalog.defaultDocId ?? "", getBasePath(catalog)),
    [catalog],
  );
  const [activeDocId, setActiveDocId] = useState(() => initialLocation.docId);
  const contentDocId = useDeferredValue(activeDocId);
  const [contentLoading, setContentLoading] = useState(false);
  const pendingScrollRef = useRef<PendingScroll | undefined>(
    initialLocation.hash ? { docId: initialLocation.docId, target: { hash: initialLocation.hash, type: "hash" } } : undefined,
  );
  const scrollSequenceRef = useRef(0);
  const activeDoc = activeDocId ? docsById.get(activeDocId) : undefined;
  const contentDoc = contentDocId ? docsById.get(contentDocId) : undefined;
  const activeNavbarItem = useMemo(() => findNavbarItemForDoc(catalog.navbar, activeDoc?.id), [activeDoc?.id, catalog.navbar]);
  const sidebarTree = useMemo(() => getSidebarTreeForNavbarItem(catalog.navTree, activeNavbarItem), [activeNavbarItem, catalog.navTree]);
  const activeHeadingId = useActiveHeading(contentDoc?.outline ?? []);
  const breadcrumbs = useMemo(() => getDocBreadcrumbs(catalog.navTree, activeDoc?.id), [activeDoc?.id, catalog.navTree]);
  const pagination = useMemo(() => getDocPagination(catalog.navTree, activeDoc?.id), [activeDoc?.id, catalog.navTree]);

  const pageTitle = useMemo(() => activeDoc?.title ?? defaultTitle ?? catalog.siteConfig.title, [activeDoc, defaultTitle, catalog.siteConfig.title]);
  const brandText = brand ?? catalog.siteConfig.title;

  const scheduleScroll = useCallback((target: ScrollTarget) => {
    const sequence = scrollSequenceRef.current + 1;
    scrollSequenceRef.current = sequence;
    const run = () => {
      if (scrollSequenceRef.current === sequence) {
        scrollMainToTarget(target);
      }
    };

    deferScroll(run);
    window.setTimeout(run, 80);
    window.setTimeout(run, 240);

    if (target.type === "hash") {
      window.setTimeout(run, 600);
      waitForContentImages(run);
    }
  }, []);

  const syncFromBrowserLocation = useCallback(() => {
    const location = readDocLocation(window.location.pathname, window.location.hash, catalog.docRoutes, catalog.defaultDocId ?? "", getBasePath(catalog));
    const target: ScrollTarget = location.hash ? { hash: location.hash, type: "hash" } : { type: "top" };

    if (location.docId !== activeDocId) {
      setContentLoading(true);
    }

    pendingScrollRef.current = { docId: location.docId, target };
    setActiveDocId(location.docId);

    if (location.docId === activeDocId) {
      pendingScrollRef.current = undefined;
      scheduleScroll(target);
    }
  }, [activeDocId, catalog, scheduleScroll]);

  useEffect(() => {
    window.addEventListener("popstate", syncFromBrowserLocation);
    return () => window.removeEventListener("popstate", syncFromBrowserLocation);
  }, [syncFromBrowserLocation]);

  const handleContentRendered = useCallback(
    (docId: string) => {
      setContentLoading(false);

      if (docId !== activeDoc?.id) {
        return;
      }

      const pendingScroll = pendingScrollRef.current;
      if (!pendingScroll || pendingScroll.docId !== docId) {
        return;
      }

      pendingScrollRef.current = undefined;
      scheduleScroll(pendingScroll.target);
    },
    [activeDoc?.id, scheduleScroll],
  );

  function selectDoc(docId: string, hash?: string) {
    if (!docsById.has(docId)) return;
    const isSameDoc = docId === activeDocId;
    const target: ScrollTarget = hash ? { hash, type: "hash" } : { type: "top" };

    if (!isSameDoc) {
      setContentLoading(true);
    }

    pendingScrollRef.current = { docId, target };
    setActiveDocId(docId);
    window.history.pushState(null, "", createDocHref({ docId, hash }, catalog.docPaths, getBasePath(catalog)));

    if (isSameDoc) {
      pendingScrollRef.current = undefined;
      scheduleScroll(target);
    }
  }

  function selectNavbarItem(key: string) {
    const item = catalog.navbar.find((navbarItem) => navbarItem.docId === key);
    if (!item) return;
    selectDoc(item.docId);
  }

  function selectHomeDoc() {
    if (!catalog.homeDocId) return;
    selectDoc(catalog.homeDocId);
  }

  const layout = (
    <Layout className="app-root">
      <DocProgressBar active={contentLoading} />
      <DocsAppHeader
        brandText={brandText}
        subtitle={catalog.siteConfig.subtitle}
        homeDocId={catalog.homeDocId}
        navbar={catalog.navbar}
        activeNavbarItem={activeNavbarItem}
        headerActions={headerActions}
        username={username}
        onLogout={onLogout}
        onSelectHome={selectHomeDoc}
        onSelectNavbar={selectNavbarItem}
      />
      <Layout className="app-shell">
        <DocsAppSidebar title={activeNavbarItem?.label ?? "目录"} activeDocId={activeDoc?.id} navTree={sidebarTree} onSelectDoc={selectDoc} />
        <Content className="app-main">
          {!hideBreadcrumbs && <DocHeader breadcrumbs={breadcrumbs} title={pageTitle} onSelect={selectDoc} />}
          <DocContent
            doc={contentDoc}
            docAssets={catalog.docAssets}
            docPaths={catalog.docPaths}
            docRoutes={catalog.docRoutes}
            basePath={getBasePath(catalog)}
            onNavigate={selectDoc}
            onRendered={handleContentRendered}
          />
          <DocPagination pagination={pagination} onSelect={selectDoc} />
        </Content>
        <DocsAppOutline activeDoc={activeDoc} activeHeadingId={activeHeadingId} onSelectDoc={selectDoc} />
      </Layout>
      <FloatButton.BackTop target={() => document.querySelector(".app-main") as HTMLElement} />
    </Layout>
  );

  return (
    <ProgressProvider color="#1677ff" height="2px" options={{ showSpinner: false }}>
      <ThemeProvider>
        <ThemedConfigProvider theme={DEFAULT_THEME_PRESET.theme}>
          {watermarkContent ? <Watermark content={watermarkContent}>{layout}</Watermark> : layout}
        </ThemedConfigProvider>
      </ThemeProvider>
    </ProgressProvider>
  );
}
