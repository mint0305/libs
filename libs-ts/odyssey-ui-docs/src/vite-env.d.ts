/// <reference types="vite/client" />

declare module "libs:docs" {
  import type { DocRecord, NavbarItem, NavNode } from "@libs/docs/headless";
  import type { DocsConfig } from "@libs/docs/plugin";

  export const defaultDocId: string | undefined;
  export const docAssets: Record<string, string>;
  export const docPaths: Record<string, string>;
  export const docRoutes: Record<string, string>;
  export const docs: DocRecord[];
  export const homeDocId: string | undefined;
  export const navbar: NavbarItem[];
  export const navTree: NavNode[];
  export const siteConfig: DocsConfig & { basePath: string; docsDir: string };
}
