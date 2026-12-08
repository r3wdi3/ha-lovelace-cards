import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const entry = "src/index.js";
const modules = new Map();

function moduleId(fromId, specifier) {
  if (!specifier.startsWith(".")) {
    throw new Error(`External dependency '${specifier}' is not supported`);
  }
  return path.posix.normalize(path.posix.join(path.posix.dirname(fromId), specifier));
}

async function collect(id) {
  if (modules.has(id)) return;
  const source = await readFile(path.join(projectRoot, id), "utf8");
  modules.set(id, source);
  const importPattern = /^import\s+(?:[^"']+?\s+from\s+)?["']([^"']+)["'];?\s*$/gm;
  for (const match of source.matchAll(importPattern)) {
    await collect(moduleId(id, match[1]));
  }
}

function transform(id, source) {
  const exports = [];

  source = source.replace(
    /^import\s+\{([\s\S]*?)\}\s+from\s+["']([^"']+)["'];?\s*$/gm,
    (_match, names, specifier) => `const {${names}} = __require(${JSON.stringify(moduleId(id, specifier))});`,
  );
  source = source.replace(
    /^import\s+["']([^"']+)["'];?\s*$/gm,
    (_match, specifier) => `__require(${JSON.stringify(moduleId(id, specifier))});`,
  );
  source = source.replace(
    /^export\s+(class|function|const|let|var)\s+([A-Za-z_$][\w$]*)/gm,
    (_match, kind, name) => {
      exports.push(name);
      return `${kind} ${name}`;
    },
  );

  if (/^\s*export\s+/m.test(source)) {
    throw new Error(`Unsupported export syntax in ${id}`);
  }

  const expose = exports.length
    ? `\nObject.assign(__exports, { ${[...new Set(exports)].join(", ")} });`
    : "";
  return `${source.trim()}${expose}\nreturn __exports;`;
}

await collect(entry);
const packageJson = JSON.parse(await readFile(path.join(projectRoot, "package.json"), "utf8"));
const definitions = [...modules.entries()].map(([id, source]) => {
  const body = transform(id, source).split("\n").map((line) => `      ${line}`).join("\n");
  return `    ${JSON.stringify(id)}: (__require) => {\n      const __exports = {};\n${body}\n    }`;
}).join(",\n");

const bundle = `/* Home Assistant Energy Cards v${packageJson.version} | generated file: edit src/, not dist/ */\n(() => {\n  "use strict";\n  const __modules = {\n${definitions}\n  };\n  const __cache = new Map();\n  const __require = (id) => {\n    if (__cache.has(id)) return __cache.get(id);\n    const factory = __modules[id];\n    if (!factory) throw new Error(\`Unknown bundled module: \${id}\`);\n    const exports = factory(__require);\n    __cache.set(id, exports);\n    return exports;\n  };\n  __require(${JSON.stringify(entry)});\n})();\n`;

await mkdir(path.join(projectRoot, "dist"), { recursive: true });
await writeFile(path.join(projectRoot, "dist/ha-lovelace-cards.js"), bundle);
console.log(`Built dist/ha-lovelace-cards.js (v${packageJson.version}, ${modules.size} modules)`);
