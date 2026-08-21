#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const ROOT = resolve(__dirname, "../../../..");

const log = (msg) => console.log(msg);
const warn = (msg) => console.warn("\x1b[33m%s\x1b[0m", msg);
const error = (msg) => console.error("\x1b[31m%s\x1b[0m", msg);
const info = (msg) => console.log("\x1b[36m%s\x1b[0m", msg);

const SOURCE_DIRS = ["internals/libs-ts/starter/src", "internals/libs-ts/ui-react/src", "apps/k8s-dashboard-web/src", "apps/segar-web/src"];

const RESOURCE_DIRS = [
  { dir: "internals/libs-ts/starter/src/i18n", format: "ts" },
  { dir: "internals/libs-ts/ui-react/src/i18n", format: "ts" },
  { dir: "apps/k8s-dashboard-web/public/locales", format: "json" },
  { dir: "apps/segar-web/src/locales", format: "json" },
];

const KNOWN_DYNAMIC = {
  key: ["default", "dark", "cartoon", "geek", "illustration", "mui", "shadcn", "bootstrap", "glass", "blossom", "serene", "v4", "lark"],
};

async function* walkDir(dir) {
  const entries = [];
  try {
    const dirHandle = await import("node:fs/promises").then((m) => m.opendir(dir));
    for await (const entry of dirHandle) {
      entries.push(entry);
    }
  } catch {
    return;
  }
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walkDir(fullPath);
    } else {
      yield fullPath;
    }
  }
}

function extractKeysFromSource(code, filePath) {
  const keys = [];
  const lines = code.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNum = i + 1;

    const matches = line.matchAll(/\bt\s*\(\s*(['"`])((?:\\\1|(?:(?!\1).))*?)\1\s*[),]/g);
    for (const match of matches) {
      const quote = match[1];
      const content = match[2];

      if (quote === "`" && content.includes("${")) {
        const dynamicVars = content.match(/\$\{(\w+)\}/g);
        if (dynamicVars) {
          const varNames = dynamicVars.map((v) => v.slice(2, -1));
          const resolvable = varNames.every((v) => KNOWN_DYNAMIC[v]);
          if (resolvable) {
            const template = content.replace(/\$\{(\w+)\}/g, "__VAL__");
            for (const val of KNOWN_DYNAMIC[varNames[0]]) {
              keys.push({
                key: template.replace("__VAL__", val),
                filePath: relative(ROOT, filePath),
                line: lineNum,
              });
            }
          } else {
            keys.push({
              key: `[dynamic: ${content}]`,
              filePath: relative(ROOT, filePath),
              line: lineNum,
              dynamic: true,
            });
          }
        }
      } else {
        keys.push({
          key: content,
          filePath: relative(ROOT, filePath),
          line: lineNum,
        });
      }
    }
  }
  return keys;
}

async function scanSourceFiles() {
  const allKeys = [];

  for (const dir of SOURCE_DIRS) {
    const fullDir = resolve(ROOT, dir);
    if (!existsSync(fullDir)) continue;

    for await (const filePath of walkDir(fullDir)) {
      if (!/\.(ts|tsx)$/.test(filePath)) continue;
      if (/\.(test|spec)\.(ts|tsx)$/.test(filePath)) continue;
      const content = await readFile(filePath, "utf-8");
      const keys = extractKeysFromSource(content, filePath);
      allKeys.push(...keys);
    }
  }

  return allKeys;
}

function flattenObject(obj, prefix = "") {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value, fullKey));
    } else {
      result[fullKey] = String(value);
    }
  }
  return result;
}

function parseTsResource(content) {
  const start = content.indexOf("{");
  const end = content.lastIndexOf("}");
  if (start === -1 || end === -1) return {};
  let objStr = content.slice(start, end + 1);
  objStr = objStr.replace(/:\s*Record\s*<\s*string\s*,\s*object\s*>/g, "");
  objStr = objStr.replace(/:\s*string/g, "");

  if (/,\s*}$/.test(objStr)) {
    objStr = objStr.replace(/,\s*}/, "}");
  }

  try {
    const fn = new Function(`return (${objStr})`);
    return fn();
  } catch {
    warn(`  Failed to parse .ts resource, trying json-compatible parse...`);
    try {
      const jsonStr = objStr
        .replace(/,\s*([}\]])/g, "$1")
        .replace(/'/g, '"')
        .replace(/([{,]\s*)(\w+)(\s*:)/g, '$1"$2"$3');
      return JSON.parse(jsonStr);
    } catch {
      error(`  Failed to parse resource file`);
      return {};
    }
  }
}

async function readResourceFiles() {
  const langResources = {};

  const addKey = (lang, ns, keyPath) => {
    if (!langResources[lang]) langResources[lang] = {};
    if (!langResources[lang][ns]) langResources[lang][ns] = new Set();
    langResources[lang][ns].add(keyPath);
  };

  // Read .ts resource files
  for (const { dir, format } of RESOURCE_DIRS) {
    if (format !== "ts") continue;
    const fullDir = resolve(ROOT, dir);
    if (!existsSync(fullDir)) continue;

    for await (const filePath of walkDir(fullDir)) {
      if (!/\.ts$/.test(filePath)) continue;
      const basename = filePath.split(/[\\/]/).pop().replace(/\.ts$/, "").toLowerCase();
      if (basename !== "en" && basename !== "zh") continue;

      const content = await readFile(filePath, "utf-8");
      const parsed = parseTsResource(content);

      for (const [ns, nsObj] of Object.entries(parsed)) {
        const flat = flattenObject(nsObj);
        for (const keyPath of Object.keys(flat)) {
          addKey(basename, ns, keyPath);
        }
      }
    }
  }

  // Read .json resource files
  for (const { dir, format } of RESOURCE_DIRS) {
    if (format !== "json") continue;
    const fullDir = resolve(ROOT, dir);
    if (!existsSync(fullDir)) continue;

    for await (const filePath of walkDir(fullDir)) {
      if (!/\.json$/.test(filePath)) continue;
      const parts = filePath.replace(/\\/g, "/").split("/");
      const lang = parts[parts.length - 2];
      const ns = parts[parts.length - 1].replace(/\.json$/, "");

      const content = await readFile(filePath, "utf-8");
      try {
        const parsed = JSON.parse(content);
        const flat = flattenObject(parsed);
        for (const keyPath of Object.keys(flat)) {
          addKey(lang, ns, keyPath);
        }
      } catch {
        warn(`  Failed to parse JSON: ${relative(ROOT, filePath)}`);
      }
    }
  }

  return langResources;
}

function nsFromKey(key) {
  const colonIdx = key.indexOf(":");
  if (colonIdx === -1) return null;
  return key.slice(0, colonIdx);
}

function nsKeyFromKey(key) {
  const colonIdx = key.indexOf(":");
  if (colonIdx === -1) return key;
  return key.slice(colonIdx + 1);
}

function main() {
  const results = { errors: [], unresolved: [], ok: 0 };

  scanSourceFiles()
    .then((sourceKeys) => {
      return readResourceFiles().then((resources) => ({ sourceKeys, resources }));
    })
    .then(({ sourceKeys, resources }) => {
      const staticKeys = sourceKeys.filter((k) => !k.dynamic);
      const dynamicKeys = sourceKeys.filter((k) => k.dynamic);

      const allResourceKeys = new Set();
      for (const [, nsMap] of Object.entries(resources)) {
        for (const [ns, keySet] of Object.entries(nsMap)) {
          for (const keyPath of keySet) {
            allResourceKeys.add(`${ns}:${keyPath}`);
          }
        }
      }

      // Check each source key against resources
      for (const sk of staticKeys) {
        const colonIdx = sk.key.indexOf(":");
        const ns = colonIdx !== -1 ? sk.key.slice(0, colonIdx) : null;
        const keyPath = colonIdx !== -1 ? sk.key.slice(colonIdx + 1) : sk.key;

        const hasInAnyNs = (lang) => {
          for (const [nsKey, keySet] of Object.entries(resources[lang] || {})) {
            if (ns) {
              if (nsKey === ns && keySet.has(keyPath)) return true;
            } else {
              if (keySet.has(keyPath)) return true;
            }
          }
          return false;
        };

        if (hasInAnyNs("zh") || hasInAnyNs("en")) {
          results.ok++;
        } else {
          results.errors.push(sk);
        }
      }

      for (const dk of dynamicKeys) {
        results.unresolved.push(dk);
      }

      // Reporting
      info("\n═══ i18n Validation Report ═══\n");

      if (results.errors.length > 0) {
        error(`\n❌ Missing translation keys (${results.errors.length}):\n`);
        for (const err of results.errors) {
          error(`  ${err.key}`);
          log(`    → ${err.filePath}:${err.line}`);
          const colonIdx = err.key.indexOf(":");
          const ns = colonIdx !== -1 ? err.key.slice(0, colonIdx) : null;
          const keyPath = colonIdx !== -1 ? err.key.slice(colonIdx + 1) : err.key;
          for (const lang of ["zh", "en"]) {
            let found = false;
            for (const [nsKey, keySet] of Object.entries(resources[lang] || {})) {
              if (ns) {
                if (nsKey === ns && keySet.has(keyPath)) {
                  found = true;
                  break;
                }
              } else {
                if (keySet.has(keyPath)) {
                  found = true;
                  break;
                }
              }
            }
            if (!found) log(`    → Missing in: ${lang}`);
          }
          log("");
        }
      }

      if (results.unresolved.length > 0) {
        warn(`\n⚠️  Unresolvable dynamic keys (${results.unresolved.length}):\n`);
        for (const dk of results.unresolved) {
          warn(`  ${dk.key}`);
          log(`    → ${dk.filePath}:${dk.line}`);
          log("");
        }
      }

      // Cross-language check: keys in zh but not in en
      const zhOnly = [];
      const enOnly = [];
      for (const lang of Object.keys(resources)) {
        for (const [ns, keySet] of Object.entries(resources[lang])) {
          for (const keyPath of keySet) {
            const fullKey = `${ns}:${keyPath}`;
            if (lang === "zh" && !resources["en"]?.[ns]?.has(keyPath)) {
              zhOnly.push(fullKey);
            } else if (lang === "en" && !resources["zh"]?.[ns]?.has(keyPath)) {
              enOnly.push(fullKey);
            }
          }
        }
      }

      if (zhOnly.length > 0) {
        warn(`\n⚠️  Keys in zh but missing in en (${zhOnly.length}):\n`);
        for (const key of zhOnly) {
          warn(`  ${key}`);
        }
      }

      if (enOnly.length > 0) {
        warn(`\n⚠️  Keys in en but missing in zh (${enOnly.length}):\n`);
        for (const key of enOnly) {
          warn(`  ${key}`);
        }
      }

      const totalChecked = results.ok + results.errors.length + results.unresolved.length;
      log(`\n📊 Summary:`);
      log(`  ✅  Found in resources: ${results.ok}`);
      log(`  ❌  Missing: ${results.errors.length}`);
      log(`  ⚠️  Unresolvable: ${results.unresolved.length}`);
      log(`  📁  Total source keys checked: ${totalChecked}`);

      info(`\n═══ End ═══\n`);

      if (results.errors.length > 0) {
        process.exit(1);
      }
    })
    .catch((err) => {
      error(`Script failed: ${err.message}`);
      console.error(err);
      process.exit(1);
    });
}

main();
