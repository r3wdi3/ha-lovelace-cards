import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const version = (process.env.RELEASE_VERSION || pkg.version || "").trim().replace(/^v/, "") || pkg.version;

const modules = [
  "src/index.js",
  "src/components/card-registry.js",
  "src/constants/zonneplan.js",
  "src/styles/zonneplan-base-style.js",
  "src/utils/opwek.js",
  "src/utils/zonneplan.js",
  "src/cards/opwek-forecast-card.js",
  "src/cards/zonneplan-price-card.js",
  "src/cards/zonneplan-sustainability-card.js",
  "src/cards/victron-efficiency-card.js",
  "src/cards/energy-flow-card.js"
];

const factories = [
  `  "src/version.js": () => ({ VERSION: ${JSON.stringify(version)} })`,
  ...modules.map((id) => {
    const source = fs.readFileSync(path.join(root, id), "utf8").trimEnd();
    new Function("__require", source);
    return `  ${JSON.stringify(id)}: (__require) => {\n${source}\n  }`;
  })
];

const bundle = `/* Home Assistant Energy Cards v${version} | generated file: edit src/, not dist/ */\n(() => {\n  "use strict";\n  const __modules = {\n${factories.join(",\n")}\n  };\n  const __cache = new Map();\n  const __require = (id) => {\n    if (__cache.has(id)) return __cache.get(id);\n    const factory = __modules[id];\n    if (!factory) throw new Error(\`Unknown bundled module: \${id}\`);\n    const exports = factory(__require);\n    __cache.set(id, exports);\n    return exports;\n  };\n  __require("src/index.js");\n})();\n`;

const output = path.join(root, "dist", "ha-lovelace-cards.js");
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, bundle);
console.log(`Built ${path.relative(root, output)} (${Buffer.byteLength(bundle)} bytes, v${version})`);