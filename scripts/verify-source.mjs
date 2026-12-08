import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";

const files = [
  "src/cards/opwek-forecast-card.js",
  "src/cards/zonneplan-price-card.js",
  "src/cards/zonneplan-sustainability-card.js",
  "src/components/card-registry.js",
  "src/constants/zonneplan.js",
  "src/styles/zonneplan-base-style.js",
  "src/utils/opwek.js",
  "src/utils/zonneplan.js",
  "src/index.js",
];

await Promise.all(files.map((file) => access(file)));
const entry = await readFile("src/index.js", "utf8");
for (const card of files.filter((file) => file.startsWith("src/cards/"))) {
  assert.ok(entry.includes(card.replace("src/", "./")), `${card} is missing from src/index.js`);
}
console.log(`Verified ${files.length} source modules.`);
