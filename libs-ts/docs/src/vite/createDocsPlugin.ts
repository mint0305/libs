/// <reference path="../types/github-slugger.d.ts" />

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import mdx from "@mdx-js/rollup";
import GithubSlugger from "github-slugger";
import matter from "gray-matter";
import { toString as mdastToString } from "mdast-util-to-string";
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import type { Plugin } from "vite";
import { normalizePath } from "vite";

const virtualModuleId = "libs:docs";
const resolvedVirtualModuleId = `\0${virtualModuleId}`;

interface DocsPluginOptions {
  config: DocsConfig;
  docsRoot: string;
}

export interface DocsConfig {
  basePath?: string;
  docsDir?: string;
  homeDocId?: string;
  navbar?: NavbarItem[];
  navbarRoot?: string;
  subtitle?: string;
  title: string;
}

export interface NavbarItem {
  docId: string;
  label: string;
  sidebarRoot: string;
}

interface CategoryConfig {
  label?: string;
  link?: CategoryLink | null;
  position?: number;
}

interface CategoryLink {
  id: string;
  type: "doc";
}

interface Frontmatter {
  sidebar_position?: number;
  sidebar_label?: string;
  slug?: string;
  title?: string;
}

interface OutlineItem {
  depth: number;
  id: string;
  text: string;
}

interface HeadingNode {
  depth: number;
  type: "heading";
}

interface DocMetadata {
  content: string;
  extension: "md" | "mdx";
  frontmatter: Frontmatter;
  id: string;
  outline: OutlineItem[];
  path: string;
  title: string;
}

interface NavNode {
  children?: NavNode[];
  docId?: string;
  key: string;
  label: string;
  order: number;
  type: "category" | "doc";
}

interface SourceDocument {
  absolutePath: string;
  metadata: DocMetadata;
}

interface SourceAsset {
  absolutePath: string;
  key: string;
}

export function defineDocsConfig(config: DocsConfig): DocsConfig {
  return config;
}

export function createDocsPlugin(options: DocsPluginOptions): Plugin[] {
  return [createDocsVirtualModulePlugin(options), createMdxPlugin()];
}

function createDocsVirtualModulePlugin(options: DocsPluginOptions): Plugin {
  const docsRoot = path.resolve(options.docsRoot);
  const config = normalizeDocsConfig(options.config);

  return {
    enforce: "pre",
    name: "libs-docs",
    configureServer(server) {
      server.watcher.add(docsRoot);
      server.watcher.on("all", (_event, file) => {
        if (!isInsideDirectory(file, docsRoot)) {
          return;
        }

        const module = server.moduleGraph.getModuleById(resolvedVirtualModuleId);
        if (module) {
          server.moduleGraph.invalidateModule(module);
        }
        server.ws.send({ type: "full-reload" });
      });
    },
    load(id) {
      if (id !== resolvedVirtualModuleId) {
        return undefined;
      }

      return createVirtualModule(docsRoot, config);
    },
    resolveId(id) {
      if (id === virtualModuleId) {
        return resolvedVirtualModuleId;
      }

      return undefined;
    },
  };
}

function createMdxPlugin(): Plugin {
  return mdx({
    include: /\.mdx$/,
    providerImportSource: "@libs/docs/mdx-runtime",
    rehypePlugins: [rehypeSlug, rehypeKatex],
    remarkPlugins: [remarkFrontmatter, remarkGfm, remarkMath],
  }) as Plugin;
}

async function createVirtualModule(docsRoot: string, config: NormalizedDocsConfig): Promise<string> {
  const files = await walk(docsRoot);
  const categories = await readCategories(files, docsRoot);
  const documents = await readDocuments(files, docsRoot);
  const assets = readAssets(files, docsRoot, documents);
  const docMetadata = documents.map((document) => document.metadata);
  const { docPaths, docRoutes } = createDocRouteMaps(docMetadata);
  const navTree = buildNavTree(docMetadata, categories, docRoutes);
  const navbar = createNavbarFromNavTree(navTree, config);
  const defaultDocId = findDefaultDocId(navTree, docMetadata, navbar);
  const homeDocId = findHomeDocId(docMetadata, config, defaultDocId);
  const mdxDocuments = documents.filter((document) => document.metadata.extension === "mdx");

  const mdxLoaderEntries = mdxDocuments.map((document) => {
    const id = JSON.stringify(document.metadata.id);
    const importPath = JSON.stringify(`/@fs/${normalizePath(document.absolutePath)}`);
    return `${id}: () => import(${importPath})`;
  });
  const assetImportEntries = assets.map((asset, index) => {
    const importPath = JSON.stringify(`/@fs/${normalizePath(asset.absolutePath)}`);
    return `import asset${index} from ${importPath};`;
  });
  const assetMapEntries = assets.map((asset, index) => `  ${JSON.stringify(asset.key)}: asset${index}`);

  const metadata = JSON.stringify(
    documents.map((document) => document.metadata),
    null,
    2,
  );

  return `
${assetImportEntries.join("\n")}

const mdxLoaders = {
${mdxLoaderEntries.map((entry) => `  ${entry}`).join(",\n")}
};

export const docs = ${metadata}.map((doc) => ({
  ...doc,
  loader: doc.extension === "mdx" ? mdxLoaders[doc.id] : undefined
}));

export const docRoutes = ${JSON.stringify(docRoutes, null, 2)};

export const docPaths = ${JSON.stringify(docPaths, null, 2)};

export const docAssets = {
${assetMapEntries.join(",\n")}
};

export const navTree = ${JSON.stringify(navTree, null, 2)};

export const navbar = ${JSON.stringify(navbar, null, 2)};

export const defaultDocId = ${JSON.stringify(defaultDocId)};

export const homeDocId = ${JSON.stringify(homeDocId)};

export const siteConfig = ${JSON.stringify(config, null, 2)};
`;
}

export function createDocRoutes(docs: DocMetadata[]): Record<string, string> {
  return createDocRouteMaps(docs).docRoutes;
}

export function createDocRouteMaps(docs: DocMetadata[]): { docPaths: Record<string, string>; docRoutes: Record<string, string> } {
  const docPaths: Record<string, string> = {};
  const routes: Record<string, string> = {};

  for (const doc of docs) {
    const directory = doc.id.split("/").slice(0, -1).join("/");
    const cleanDirectory = stripNumericPrefixes(directory);
    const routeCandidates =
      doc.frontmatter.slug === "./"
        ? [cleanDirectory, directory, removeIndexSegment(stripNumericPrefixes(doc.id)), removeIndexSegment(doc.id), stripNumericPrefixes(doc.id), doc.id]
        : [stripNumericPrefixes(doc.id), doc.id, removeIndexSegment(stripNumericPrefixes(doc.id)), removeIndexSegment(doc.id)];

    if (doc.frontmatter.slug === "./") {
      routeCandidates.push(directory, cleanDirectory);
    }

    const canonicalRoute = routeCandidates.map(normalizeRoute).find(Boolean);
    if (canonicalRoute) {
      docPaths[doc.id] = canonicalRoute;
    }

    for (const candidate of routeCandidates) {
      const normalized = normalizeRoute(candidate);
      if (normalized) {
        routes[normalized] = doc.id;
      }
    }
  }

  return { docPaths, docRoutes: routes };
}

async function walk(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(fullPath)));
      continue;
    }
    files.push(fullPath);
  }

  return files;
}

async function readCategories(files: string[], docsRoot: string): Promise<Map<string, CategoryConfig>> {
  const categories = new Map<string, CategoryConfig>();

  for (const file of files) {
    if (!file.endsWith("_category_.json")) {
      continue;
    }

    const relativePath = toDocsPath(docsRoot, file);
    const directoryPath = path.posix.dirname(relativePath);
    const key = directoryPath === "." ? "" : directoryPath;
    categories.set(key, normalizeCategory(JSON.parse(await readFile(file, "utf8"))));
  }

  return categories;
}

async function readDocuments(files: string[], docsRoot: string): Promise<SourceDocument[]> {
  const documents: SourceDocument[] = [];

  for (const file of files) {
    if (!/\.(md|mdx)$/.test(file)) {
      continue;
    }

    const relativePath = toDocsPath(docsRoot, file);
    const source = await readFile(file, "utf8");
    documents.push({
      absolutePath: file,
      metadata: createDocMetadata(relativePath, source),
    });
  }

  return documents.sort((a, b) => a.metadata.id.localeCompare(b.metadata.id));
}

function readAssets(files: string[], docsRoot: string, documents: SourceDocument[]): SourceAsset[] {
  const referencedAssetKeys = new Set(documents.flatMap((document) => extractReferencedAssetKeys(document.metadata)));
  return files
    .filter((file) => !/\.(md|mdx)$/.test(file) && !file.endsWith("_category_.json"))
    .map((file) => ({
      absolutePath: file,
      key: toDocsPath(docsRoot, file),
    }))
    .filter((asset) => referencedAssetKeys.has(asset.key))
    .sort((a, b) => a.key.localeCompare(b.key));
}

function extractReferencedAssetKeys(doc: DocMetadata): string[] {
  const assetHrefs = [
    ...Array.from(doc.content.matchAll(/!\[[^\]]*]\((?<href>[^)\s]+)(?:\s+"[^"]*")?\)/g)).map((match) => match.groups?.href),
    ...Array.from(doc.content.matchAll(/<img\b[^>]*\bsrc=["'](?<href>[^"']+)["'][^>]*>/gi)).map((match) => match.groups?.href),
  ].filter((href): href is string => typeof href === "string" && href.length > 0 && !isExternalAssetHref(href));

  return assetHrefs.map((href) => resolveAssetKey(doc.path, href));
}

function resolveAssetKey(docPath: string, href: string): string {
  const currentDirectory = docPath.split("/").slice(0, -1);
  const resolvedParts: string[] = [];
  const pathWithoutHash = href.split("#")[0]?.split("?")[0] ?? href;

  for (const part of [...currentDirectory, ...pathWithoutHash.split("/")]) {
    if (!part || part === ".") {
      continue;
    }

    if (part === "..") {
      resolvedParts.pop();
      continue;
    }

    resolvedParts.push(part);
  }

  return resolvedParts.join("/");
}

function isExternalAssetHref(href: string): boolean {
  return /^(https?:|data:|blob:|\/)/.test(href);
}

function createDocMetadata(relativePath: string, source: string): DocMetadata {
  const id = removeExtension(relativePath);
  const { content, data } = readFrontmatter(source);
  const extension: "md" | "mdx" = relativePath.endsWith(".mdx") ? "mdx" : "md";
  const fallbackTitle = humanizeSegment(id.split("/").at(-1) ?? id);
  const title = data.title ?? data.sidebar_label ?? titleFromMarkdown(content, fallbackTitle, extension);

  return {
    content,
    extension,
    frontmatter: data,
    id,
    outline: extractOutline(content, extension),
    path: relativePath,
    title,
  };
}

function readFrontmatter(source: string): { content: string; data: Frontmatter } {
  const parsed = matter(source);
  return { content: parsed.content, data: normalizeFrontmatter(parsed.data) };
}

function extractOutline(markdown: string, extension: "md" | "mdx" = "md"): OutlineItem[] {
  const processor = unified().use(remarkParse).use(remarkMath);
  if (extension === "mdx") {
    processor.use(remarkMdx);
  }
  const tree = processor.parse(markdown);
  const slugger = new GithubSlugger();
  const outline: OutlineItem[] = [];
  type MdastToStringInput = Parameters<typeof mdastToString>[0];

  visit(tree, "heading", (node) => {
    if (!isHeadingNode(node)) {
      return;
    }

    const text = mdastToString(node as MdastToStringInput).trim();
    if (!text) {
      return;
    }

    outline.push({
      depth: node.depth,
      id: slugger.slug(text),
      text,
    });
  });

  return outline;
}

function isHeadingNode(value: unknown): value is HeadingNode {
  return isRecord(value) && value.type === "heading" && typeof value.depth === "number";
}

function titleFromMarkdown(markdown: string, fallback: string, extension: "md" | "mdx" = "md"): string {
  const firstHeading = extractOutline(markdown, extension).find((heading) => heading.depth === 1);
  return firstHeading?.text ?? fallback;
}

function buildNavTree(docs: DocMetadata[], categories: Map<string, CategoryConfig>, docRoutes: Record<string, string>): NavNode[] {
  const root: NavNode[] = [];
  const directoryNodes = new Map<string, NavNode>();
  const docIds = new Set(docs.map((doc) => doc.id));
  const categoryIndexDocIds = findCategoryIndexDocIds(docs, categories);

  function getLevelNodes(parentPath: string): NavNode[] {
    if (!parentPath) return root;
    const parent = directoryNodes.get(parentPath);
    if (!parent) return root;
    parent.children ??= [];
    return parent.children;
  }

  for (const doc of docs) {
    const parts = removeExtension(doc.path).split("/");
    const fileName = parts.at(-1) ?? doc.id;
    let parentPath = "";

    for (const segment of parts.slice(0, -1)) {
      const currentPath = parentPath ? `${parentPath}/${segment}` : segment;
      if (!directoryNodes.has(currentPath)) {
        const node = createDirectoryNode(currentPath, categories, docIds, docRoutes, categoryIndexDocIds);
        directoryNodes.set(currentPath, node);
        getLevelNodes(parentPath).push(node);
      }
      parentPath = currentPath;
    }

    const parentCategory = parentPath ? directoryNodes.get(parentPath) : undefined;
    if (parentCategory?.docId === doc.id) {
      continue;
    }

    getLevelNodes(parentPath).push({
      docId: doc.id,
      key: doc.id,
      label: doc.frontmatter.sidebar_label ?? doc.title,
      order: doc.frontmatter.sidebar_position ?? pathOrder(fileName),
      type: "doc",
    });
  }

  return sortTree(root);
}

function createDirectoryNode(
  directoryPath: string,
  categories: Map<string, CategoryConfig>,
  docIds: Set<string>,
  docRoutes: Record<string, string>,
  categoryIndexDocIds: Map<string, string>,
): NavNode {
  const segment = directoryPath.split("/").at(-1) ?? directoryPath;
  const category = categories.get(directoryPath);

  return {
    children: [],
    docId: resolveCategoryDocId(directoryPath, category, docIds, docRoutes, categoryIndexDocIds),
    key: directoryPath,
    label: category?.label ?? humanizeSegment(segment),
    order: category?.position ?? pathOrder(segment),
    type: "category",
  };
}

function findCategoryIndexDocIds(docs: DocMetadata[], categories: Map<string, CategoryConfig>): Map<string, string> {
  const indexDocIds = new Map<string, string>();

  for (const doc of docs) {
    const directory = doc.id.split("/").slice(0, -1).join("/");
    if (!directory) {
      continue;
    }

    const category = categories.get(directory);
    if (category?.link !== undefined) {
      continue;
    }

    const fileName = doc.id.split("/").at(-1)?.toLowerCase();
    if (fileName === "index" || fileName === "readme") {
      indexDocIds.set(directory, doc.id);
    }
  }

  return indexDocIds;
}

function sortTree(nodes: NavNode[]): NavNode[] {
  return nodes.sort(nodeSort).map((node) => ({
    ...node,
    children: node.children ? sortTree(node.children) : undefined,
  }));
}

function nodeSort(a: NavNode, b: NavNode): number {
  if (a.order !== b.order) return a.order - b.order;
  if (a.type !== b.type) return a.type === "category" ? -1 : 1;
  return a.label.localeCompare(b.label, "zh-Hans-CN");
}

function findDefaultDocId(docsTree: NavNode[], docs: DocMetadata[], navbar: NavbarItem[]): string | undefined {
  const docIds = new Set(docs.map((doc) => doc.id));
  const navbarDocId = navbar.find((item) => docIds.has(item.docId))?.docId;
  return navbarDocId ?? findFirstDocId(docsTree);
}

function findHomeDocId(docs: DocMetadata[], config: Pick<DocsConfig, "homeDocId">, defaultDocId?: string): string | undefined {
  const docIds = new Set(docs.map((doc) => doc.id));
  if (config.homeDocId && docIds.has(config.homeDocId)) {
    return config.homeDocId;
  }

  return docs.find((doc) => isRootHomeDoc(doc.id))?.id ?? defaultDocId;
}

function isRootHomeDoc(docId: string): boolean {
  const normalized = docId.toLowerCase();
  return normalized === "index" || normalized === "readme";
}

export function createNavbarFromNavTree(navTree: NavNode[], config: Pick<DocsConfig, "navbar" | "navbarRoot">): NavbarItem[] {
  const configuredNavbar = normalizeNavbar(config.navbar);
  if (configuredNavbar.length > 0) {
    return configuredNavbar;
  }

  const rootNodes = config.navbarRoot ? findNavbarRootNodes(navTree, config.navbarRoot) : navTree;

  return rootNodes.flatMap((node) => {
    const docId = node.type === "doc" ? node.docId : findFirstDocId(node.children ?? []);
    if (!docId) {
      return [];
    }

    return [
      {
        docId,
        label: node.label,
        sidebarRoot: node.key,
      },
    ];
  });
}

function findNavbarRootNodes(navTree: NavNode[], navbarRoot: string): NavNode[] {
  const rootNode = findNodeByKey(navTree, navbarRoot);
  if (!rootNode) {
    return navTree;
  }

  if (rootNode.type === "doc") {
    return [rootNode];
  }

  return rootNode.children ?? [];
}

function findNodeByKey(nodes: NavNode[], key: string): NavNode | undefined {
  for (const node of nodes) {
    if (node.key === key) {
      return node;
    }

    const child = node.children ? findNodeByKey(node.children, key) : undefined;
    if (child) {
      return child;
    }
  }

  return undefined;
}

function findFirstDocId(nodes: NavNode[]): string | undefined {
  for (const node of nodes) {
    if (node.type === "doc") {
      return node.docId;
    }

    const childDocId = node.children ? findFirstDocId(node.children) : undefined;
    if (childDocId) {
      return childDocId;
    }
  }

  return undefined;
}

function normalizeNavbar(value: unknown): NavbarItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item) => {
    if (!isRecord(item)) {
      return [];
    }

    if (typeof item.label !== "string" || typeof item.docId !== "string" || typeof item.sidebarRoot !== "string") {
      return [];
    }

    return [
      {
        docId: item.docId,
        label: item.label,
        sidebarRoot: item.sidebarRoot,
      },
    ];
  });
}

function normalizeCategory(value: unknown): CategoryConfig {
  if (!isRecord(value)) {
    return {};
  }

  return {
    label: typeof value.label === "string" ? value.label : undefined,
    link: normalizeCategoryLink(value.link),
    position: typeof value.position === "number" ? value.position : undefined,
  };
}

function resolveCategoryDocId(
  directoryPath: string,
  category: CategoryConfig | undefined,
  docIds: Set<string>,
  docRoutes: Record<string, string>,
  categoryIndexDocIds: Map<string, string>,
): string | undefined {
  if (category?.link === null) {
    return undefined;
  }

  if (category?.link) {
    if (docIds.has(category.link.id)) {
      return category.link.id;
    }

    return docRoutes[normalizeRoute(category.link.id)];
  }

  return categoryIndexDocIds.get(directoryPath);
}

function normalizeCategoryLink(value: unknown): CategoryLink | null | undefined {
  if (value === null) {
    return null;
  }

  if (!isRecord(value)) {
    return undefined;
  }

  if (value.type !== "doc" || typeof value.id !== "string") {
    return undefined;
  }

  return {
    id: value.id,
    type: "doc",
  };
}

function normalizeFrontmatter(value: unknown): Frontmatter {
  if (!isRecord(value)) {
    return {};
  }

  return {
    sidebar_label: typeof value.sidebar_label === "string" ? value.sidebar_label : undefined,
    sidebar_position: typeof value.sidebar_position === "number" ? value.sidebar_position : undefined,
    slug: typeof value.slug === "string" ? value.slug : undefined,
    title: typeof value.title === "string" ? value.title : undefined,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function removeExtension(value: string): string {
  return value.replace(/\.(md|mdx)$/, "");
}

function stripNumericPrefixes(value: string): string {
  return value
    .split("/")
    .map((segment) => segment.replace(/^\d+[-_]/, ""))
    .join("/");
}

function removeIndexSegment(value: string): string {
  return value.replace(/\/index$/, "");
}

function normalizeRoute(value: string): string {
  return removeExtension(value)
    .replace(/\/+/g, "/")
    .replace(/^\/|\/$/g, "");
}

function humanizeSegment(segment: string): string {
  return segment
    .replace(/^\d+[-_]/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function pathOrder(segment: string): number {
  const match = /^(\d+)[-_]/.exec(segment);
  return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
}

function toDocsPath(docsRoot: string, file: string): string {
  return normalizePath(path.relative(docsRoot, file));
}

function isInsideDirectory(file: string, directory: string): boolean {
  const relativePath = path.relative(directory, file);
  return Boolean(relativePath) && !relativePath.startsWith("..") && !path.isAbsolute(relativePath);
}

interface NormalizedDocsConfig extends DocsConfig {
  basePath: string;
  docsDir: string;
}

function normalizeDocsConfig(config: DocsConfig): NormalizedDocsConfig {
  return {
    ...config,
    basePath: normalizeBasePath(config.basePath ?? ""),
    docsDir: config.docsDir ?? "docs",
  };
}

function normalizeBasePath(basePath: string): string {
  const normalized = basePath.replace(/^\/|\/$/g, "");
  return normalized ? `/${normalized}` : "";
}

export function createNavTreeForTests(docs: DocMetadata[], categories: Map<string, CategoryConfig>): NavNode[] {
  return buildNavTree(docs, categories, createDocRoutes(docs));
}

export function createHomeDocIdForTests(docs: DocMetadata[], config: Pick<DocsConfig, "homeDocId" | "title">): string | undefined {
  const navTree = buildNavTree(docs, new Map(), createDocRoutes(docs));
  const defaultDocId = findDefaultDocId(navTree, docs, createNavbarFromNavTree(navTree, {}));
  return findHomeDocId(docs, config, defaultDocId);
}
