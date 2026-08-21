import { access, readFile, readdir } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const manifest = JSON.parse(await readFile(path.join(root, "docs/governance/projects.json"), "utf8"));
const ids = new Set();
async function exists(target) { try { await access(target); return true; } catch { return false; } }
for (const project of manifest.projects) {
  if (ids.has(project.id)) throw new Error(`Duplicate project id: ${project.id}`);
  ids.add(project.id);
  const directory = path.join(root, project.path);
  if (!(await exists(path.join(directory, "README.md")))) throw new Error(`Missing README: ${project.path}`);
  let policyDirectory = directory;
  while (policyDirectory.startsWith(root) && !(await exists(path.join(policyDirectory, "AGENTS.md")))) policyDirectory = path.dirname(policyDirectory);
  if (!policyDirectory.startsWith(root) || !(await exists(path.join(policyDirectory, "AGENTS.md")))) throw new Error(`No inherited AGENTS policy: ${project.path}`);
  const packagePath = path.join(directory, "package.json");
  if (await exists(packagePath)) {
    const pkg = JSON.parse(await readFile(packagePath, "utf8"));
    if (!pkg.scripts?.check) throw new Error(`${project.path}: package.json must expose check`);
    if (project.path.startsWith("libs-ts/") && project.id !== "devconfig" && !pkg.devDependencies?.["@libs/devconfig"])
      throw new Error(`${project.path}: cannot resolve @libs/devconfig from its workspace root`);
  }
}

async function markdownFiles(directory) {
  const output = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if ([".git", "build", "dist", "node_modules"].includes(entry.name)) continue;
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) output.push(...await markdownFiles(target));
    else if (entry.name.endsWith(".md") && !["CLAUDE.md", "QWEN.md"].includes(entry.name)) output.push(target);
  }
  return output;
}
for (const file of await markdownFiles(root)) {
  const source = await readFile(file, "utf8");
  for (const match of source.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const link = match[1].split("#")[0];
    if (!link || /^(https?:|mailto:|#)/.test(link)) continue;
    if (!(await exists(path.resolve(path.dirname(file), decodeURIComponent(link))))) throw new Error(`${path.relative(root, file)}: broken link ${match[1]}`);
  }
}
console.log(`Validated ${manifest.projects.length} shared library projects and inherited policies.`);
