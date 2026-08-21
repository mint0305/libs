import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const uiRoot = path.resolve(import.meta.dirname, "../../odyssey-ui/src");
const tokensSource = await readFile(path.join(uiRoot, "styles/tokens.css"), "utf8");
const manifest = JSON.parse(await readFile(path.resolve(import.meta.dirname, "../src/tokens.json"), "utf8"));
const declared = new Set([...tokensSource.matchAll(/(--od-[a-z0-9-]+)\s*:/g)].map((match) => match[1]));
const publicDeclared = new Set([...declared].filter((name) => !name.startsWith("--od-palette-")));
const documented = new Set(manifest.map((token) => token.name));

async function cssFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await cssFiles(target));
    else if (entry.name.endsWith(".css")) files.push(target);
  }
  return files;
}

const used = new Set();
for (const file of await cssFiles(uiRoot)) {
  const source = await readFile(file, "utf8");
  for (const match of source.matchAll(/var\((--od-[a-z0-9-]+)/g)) used.add(match[1]);
  if (/--od-color-|--od-shadow-popup|--od-line-height\s*[:)]/.test(source))
    throw new Error(`Legacy Odyssey token found in ${path.relative(uiRoot, file)}`);
}
const missingDeclarations = [...used].filter((name) => !declared.has(name));
const missingDocs = [...publicDeclared].filter((name) => !documented.has(name));
const staleDocs = [...documented].filter((name) => !publicDeclared.has(name));
if (missingDeclarations.length) throw new Error(`Undeclared tokens: ${missingDeclarations.join(", ")}`);
if (missingDocs.length) throw new Error(`Undocumented tokens: ${missingDocs.join(", ")}`);
if (staleDocs.length) throw new Error(`Stale documented tokens: ${staleDocs.join(", ")}`);

function declarationsFor(selector) {
  const start = tokensSource.indexOf(selector);
  const body = tokensSource.slice(tokensSource.indexOf("{", start) + 1, tokensSource.indexOf("}", start));
  return new Map([...body.matchAll(/(--od-[a-z0-9-]+)\s*:\s*([^;]+);/g)].map((match) => [match[1], match[2].trim()]));
}
function resolveValue(name, theme, seen = new Set()) {
  if (seen.has(name)) throw new Error(`Circular token reference: ${name}`);
  seen.add(name);
  const value = theme.get(name) ?? light.get(name);
  if (!value) throw new Error(`Missing theme value: ${name}`);
  const reference = value.match(/^var\((--od-[a-z0-9-]+)\)$/)?.[1];
  return reference ? resolveValue(reference, theme, seen) : value;
}
function luminance(value) {
  const match = value.match(/^oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
  if (!match) throw new Error(`Contrast token must resolve to OKLCH: ${value}`);
  const l = Number(match[1]);
  const c = Number(match[2]);
  const h = Number(match[3]) * Math.PI / 180;
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const l1 = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m1 = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s1 = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const red = Math.min(1, Math.max(0, 4.0767416621 * l1 - 3.3077115913 * m1 + 0.2309699292 * s1));
  const green = Math.min(1, Math.max(0, -1.2684380046 * l1 + 2.6097574011 * m1 - 0.3413193965 * s1));
  const blue = Math.min(1, Math.max(0, -0.0041960863 * l1 - 0.7034186147 * m1 + 1.707614701 * s1));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}
function contrast(first, second, theme) {
  const a = luminance(resolveValue(first, theme));
  const b = luminance(resolveValue(second, theme));
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
const light = declarationsFor(":where([data-od-root])");
const dark = declarationsFor(":where([data-od-theme=\"dark\"])");
const pairs = ["background", "card", "popover", "primary", "secondary", "muted", "accent", "destructive"];
for (const [themeName, theme] of [["light", light], ["dark", dark]]) {
  for (const pair of pairs) {
    const ratio = contrast(`--od-${pair}`, `--od-${pair === "background" ? "foreground" : `${pair}-foreground`}`, theme);
    if (ratio < 4.5) throw new Error(`${themeName} ${pair} contrast ${ratio.toFixed(2)} is below 4.5`);
  }
}
console.log(`Validated ${publicDeclared.size} public tokens, ${used.size} references and ${pairs.length * 2} AA color pairs.`);
