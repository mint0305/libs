import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { odysseyCssVariables } from "../../odyssey-ui/src/token-contract.ts";
import { odysseyBuiltinPresets, resolveOdysseyTheme } from "../../odyssey-ui/src/theme.ts";

const uiRoot = path.resolve(import.meta.dirname, "../../odyssey-ui/src");
const tokensSource = await readFile(path.join(uiRoot, "styles/tokens.css"), "utf8");
const manifest = JSON.parse(await readFile(path.resolve(import.meta.dirname, "../src/tokens.json"), "utf8"));
const declared = new Set([...tokensSource.matchAll(/(--od-[a-z0-9-]+)\s*:/g)].map((match) => match[1]));
const publicDeclared = new Set([...declared].filter((name) => !name.startsWith("--od-palette-")));
const documented = new Set(manifest.map((token) => token.name));
const contracted = new Set(Object.values(odysseyCssVariables));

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
const missingContract = [...publicDeclared].filter((name) => !contracted.has(name));
const staleContract = [...contracted].filter((name) => !publicDeclared.has(name));
if (missingDeclarations.length) throw new Error(`Undeclared tokens: ${missingDeclarations.join(", ")}`);
if (missingDocs.length) throw new Error(`Undocumented tokens: ${missingDocs.join(", ")}`);
if (staleDocs.length) throw new Error(`Stale documented tokens: ${staleDocs.join(", ")}`);
if (missingContract.length) throw new Error(`Tokens missing from the JS contract: ${missingContract.join(", ")}`);
if (staleContract.length) throw new Error(`Stale tokens in the JS contract: ${staleContract.join(", ")}`);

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
function contrast(first, second) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
const presets = Object.keys(odysseyBuiltinPresets);
if (/data-od-preset=\"(?:balanced|soft|sharp)\"/.test(tokensSource)) throw new Error("Legacy Odyssey preset selector found");
const pairs = [
  ["background", "foreground"],
  ["card", "cardForeground"],
  ["popover", "popoverForeground"],
  ["primary", "primaryForeground"],
  ["secondary", "secondaryForeground"],
  ["muted", "mutedForeground"],
  ["accent", "accentForeground"],
  ["destructive", "destructiveForeground"],
  ["info", "infoForeground"],
  ["success", "successForeground"],
  ["warning", "warningForeground"],
];
for (const preset of presets) {
  for (const themeName of ["light", "dark"]) {
    const semantic = resolveOdysseyTheme(odysseyBuiltinPresets[preset], themeName, "comfortable").semantic;
    for (const [surface, foreground] of pairs) {
      const ratio = contrast(semantic[surface], semantic[foreground]);
      if (ratio < 4.5) throw new Error(`${preset} ${themeName} ${surface} contrast ${ratio.toFixed(2)} is below 4.5`);
    }
  }
}
console.log(`Validated ${publicDeclared.size} public tokens, ${used.size} references and ${pairs.length * presets.length * 2} AA color pairs.`);
