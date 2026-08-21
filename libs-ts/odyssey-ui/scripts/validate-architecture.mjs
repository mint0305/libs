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
}

const entrypoint = await readFile(path.join(root, "index.ts"), "utf8");
if (entrypoint.includes("@base-ui/react")) throw new Error("The public entrypoint must not re-export Base UI.");
console.log(`Validated Odyssey architecture boundaries across ${files.length} source files.`);
