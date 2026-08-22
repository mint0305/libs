import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../src");
async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map(async (entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(target) : [target];
  }))).flat();
}

const files = await walk(root);
const relativeFiles = new Set(files.map((file) => path.relative(root, file)));
const forbiddenDependencies = ["tailwind", "class-variance-authority", "@ant-design/cssinjs", "from \"antd\""];
for (const file of files.filter((candidate) => /\.(ts|tsx|css)$/.test(candidate))) {
  const source = await readFile(file, "utf8");
  const relative = path.relative(root, file);
  for (const dependency of forbiddenDependencies) {
    if (source.includes(dependency)) throw new Error(`Forbidden styling dependency in ${relative}: ${dependency}`);
  }
  if (source.includes("@base-ui/react") && !relative.startsWith(`components${path.sep}`)) {
    throw new Error(`Base UI import outside the component adapter boundary: ${relative}`);
  }
  if (relative.startsWith(`components${path.sep}`) && relative.endsWith(".css") && !relative.endsWith(".module.css")) {
    throw new Error(`Component CSS must be scoped as a CSS Module: ${relative}`);
  }
  if (relative.startsWith(`components${path.sep}`) && source.includes("--od-palette-")) {
    throw new Error(`Components must consume semantic or component tokens, not palette tokens: ${relative}`);
  }

  const componentParts = relative.split(path.sep);
  if (componentParts[0] === "components" && componentParts.length === 2 && /\.(tsx|module\.css)$/.test(componentParts[1])) {
    throw new Error(`Component source and styles must be colocated in a named directory: ${relative}`);
  }
  if (componentParts[0] === "components" && componentParts.length >= 3 && relative.endsWith(".module.css")) {
    const expected = `${componentParts[1]}.module.css`;
    if (componentParts.at(-1) !== expected) throw new Error(`Component stylesheet must be named ${expected}: ${relative}`);
  }
  if (componentParts[0] === "components" && componentParts.length >= 3 && relative.endsWith(".tsx") && !relative.endsWith(".test.tsx")) {
    for (const match of source.matchAll(/from\s+["']([^"']+\.module\.css)["']/g)) {
      if (match[1] !== `./${componentParts[1]}.module.css`) {
        throw new Error(`Components may only import their colocated CSS Module: ${relative} -> ${match[1]}`);
      }
    }
  }
}

const componentEntries = await readdir(path.join(root, "components"), { withFileTypes: true });
for (const entry of componentEntries.filter((candidate) => candidate.isDirectory())) {
  for (const required of [`components${path.sep}${entry.name}${path.sep}${entry.name}.tsx`, `components${path.sep}${entry.name}${path.sep}${entry.name}.module.css`, `components${path.sep}${entry.name}${path.sep}index.ts`]) {
    if (!relativeFiles.has(required)) throw new Error(`Incomplete component directory, missing ${required}`);
  }
}

const entrypoint = await readFile(path.join(root, "index.ts"), "utf8");
if (entrypoint.includes("@base-ui/react")) throw new Error("The public entrypoint must not re-export Base UI.");
if (/compileOdysseyPresetCss|resolveOdysseyTheme|defineOdysseyPresets/.test(entrypoint)) {
  throw new Error("Build-time theme tools must not be exported from the browser entrypoint.");
}
const provider = await readFile(path.join(root, "OdysseyProvider.tsx"), "utf8");
if (/from ["']\.\/theme["']|resolvedThemeToStyle|--od-/.test(provider)) {
  throw new Error("OdysseyProvider must only switch static theme attributes, not resolve or inject theme tokens.");
}
console.log(`Validated Odyssey architecture boundaries across ${files.length} source files.`);
