import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

function walkSrc(dir) {
  const entries = fs.readdirSync(path.join(root, dir), { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const rel = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walkSrc(rel));
    else if (entry.name.endsWith(".js")) files.push(rel);
  }
  return files;
}

const buildScript = read("scripts/build.mjs");
for (const srcFile of walkSrc("src")) {
  assert.ok(
    buildScript.includes(`"${srcFile}"`),
    `Source file ${srcFile} is missing from scripts/build.mjs modules list`
  );
  assert.equal(
    read(srcFile).includes("- {"),
    false,
    `Malformed CSS selector '- {' found in ${srcFile}`
  );
}

const bundle = read("dist/ha-lovelace-cards.js");
new vm.Script(bundle, { filename: "dist/ha-lovelace-cards.js" });

const escapedVersion = pkg.version.replaceAll(".", "\\.");
assert.match(bundle, new RegExp(`Home Assistant Energy Cards v${escapedVersion}`));
assert.match(
  bundle,
  new RegExp(`"src/version\\.js": \\(\\) => \\(\\{ VERSION: "${escapedVersion}" \\}\\)`),
  `Virtual module src/version.js in bundle must expose VERSION "${pkg.version}"`
);
assert.equal(bundle.includes('"1.1.0"'), false, "Stale v1.1.0 card version found");
assert.equal(bundle.includes("Home Assistant Energy Cards v1.2.0"), false, "Stale bundle version found");

const registered = new Map();
class HTMLElementStub {
  attachShadow() {
    this.shadowRoot = { innerHTML: "", querySelectorAll: () => [], querySelector: () => null };
    return this.shadowRoot;
  }
}
const context = {
  console: { info() {}, warn() {}, error() {} },
  HTMLElement: HTMLElementStub,
  customElements: { get: (name) => registered.get(name), define: (name, element) => registered.set(name, element) },
  window: { customCards: [], addEventListener() {}, removeEventListener() {}, setInterval, clearInterval },
  navigator: { language: "nl-NL" },
  requestAnimationFrame: (callback) => callback(),
  CustomEvent: class { constructor(type, options) { this.type = type; this.detail = options?.detail; } },
  URLSearchParams,
  Intl,
  Date,
  Math,
  Map,
  Set,
  Promise
};
context.globalThis = context;
vm.createContext(context);
vm.runInContext(bundle, context);

const expectedCards = [
  "opwek-forecast-card",
  "zonneplan-price-card",
  "zonneplan-sustainability-card",
  "victron-efficiency-card",
  "energy-flow-card"
];
for (const type of expectedCards) {
  assert.ok(registered.has(type), `${type} was not registered`);
}
assert.equal(context.window.customCards.length, expectedCards.length, `Exactly ${expectedCards.length} cards must be exposed in the picker`);

const priceSource = read("src/cards/zonneplan-price-card.js");
for (const required of ["data-quarter-key", "selectedQuarterPanel", "cheapestWindow", "quarter-clear", "cheapBlockQuarters", "glowIntensity"]) {
  assert.ok(priceSource.includes(required), `Missing price-card feature: ${required}`);
}
globalThis.HTMLElement = HTMLElementStub;
const priceFactory = new Function("__require", priceSource);
const priceExports = priceFactory((id) => {
  if (id === "src/version.js") return { VERSION: pkg.version };
  if (id.endsWith("card-registry.js")) return { registerCard() {} };
  if (id.endsWith("zonneplan.js") && id.includes("constants")) return { DAY_EVENT: "test", SYMBOLS: { euro: "€", bullet: "·", dash: "–", down: "↓", lightning: "⚡" } };
  if (id.endsWith("zonneplan-base-style.js")) return { BASE_STYLE: "" };
  if (id.endsWith("utils/zonneplan.js")) return { currentPoint() {}, dayKey() {}, escapeHtml: String, formatDay() {}, formatTime() {}, localeFor() {}, minuteOfDay() {}, niceMaximum() {}, normalizePriceConfig: (value) => value, priceCategory() {}, pricePoints: () => [], tomorrowKey() {} };
  throw new Error(`Unexpected dependency ${id}`);
});
const priceCard = new priceExports.ZonneplanPriceCard();
const quarter = 15 * 60000;
const pricePoints = [0.3, 0.1, 0.2, 0.4].map((price, index) => ({ start: new Date(index * quarter), end: new Date((index + 1) * quarter), price }));
assert.ok(Math.abs(priceCard.cheapestWindow(pricePoints, 2).average - 0.15) < 1e-9, "Cheapest contiguous window must be calculated");

if (typeof priceCard.roundPrice === "function" && typeof priceCard.matchingWindows === "function") {
  const floatPoints = [
    { start: new Date(0), end: new Date(quarter), price: 0.32000000000000006 },
    { start: new Date(quarter), end: new Date(2 * quarter), price: 0.25 },
    { start: new Date(2 * quarter), end: new Date(3 * quarter), price: 0.32 },
    { start: new Date(3 * quarter), end: new Date(4 * quarter), price: 0.40 }
  ];
  const win = priceCard.matchingWindows(floatPoints, floatPoints[0], { decimals: 3, timeZone: "UTC" }, "nl-NL");
  assert.equal(win.cheaperCount, 1);
  assert.equal(win.equalCount, 1);
  assert.ok(win.rangesText.length > 0);
}

const sustainabilitySource = read("src/cards/zonneplan-sustainability-card.js");
assert.ok(sustainabilitySource.includes("glowIntensity"), "Missing sustainability-card feature: glowIntensity");

const victronSource = read("src/cards/victron-efficiency-card.js");
assert.ok(victronSource.includes("glow_intensity"), "Missing victron-card feature: glow_intensity");
const victronFactory = new Function("__require", victronSource);
const victronExports = victronFactory((id) => {
  if (id === "src/components/card-registry.js") return { registerCard() {} };
  if (id === "src/version.js") return { VERSION: pkg.version };
  throw new Error(`Unexpected dependency ${id}`);
});
assert.equal(victronExports.VICTRON_EFFICIENCY_CARD_VERSION, pkg.version);
const samples = [{ time: 0, value: 0 }, { time: 150000, value: 100 }];
assert.equal(victronExports.timeWeightedAverage(samples, 0, 300000), 50);
const standby = victronExports.aggregateHistory([{ time: 0, value: 91 }], [{ time: 0, value: 10 }], 0, 300000, 5, 50);
assert.equal(standby[0].efficiency, 0, "Efficiency must be zero below the power threshold");
const exactThreshold = victronExports.aggregateHistory([{ time: 0, value: 88 }], [{ time: 0, value: 50 }], 0, 300000, 5, 50);
assert.equal(exactThreshold[0].active, true);
assert.equal(exactThreshold[0].efficiency, 88);
const active = victronExports.aggregateHistory([{ time: 0, value: 91 }], [{ time: 0, value: 500 }], 0, 300000, 5, 50);
assert.equal(active[0].efficiency, 91, "Active efficiency must be retained");

const energyFlowSource = read("src/cards/energy-flow-card.js");
assert.ok(energyFlowSource.includes("glow_intensity"), "Missing energy-flow-card feature: glow_intensity");
const energyFlowFactory = new Function("__require", energyFlowSource);
const energyFlowExports = energyFlowFactory((id) => {
  if (id === "src/components/card-registry.js") return { registerCard() {} };
  if (id === "src/version.js") return { VERSION: pkg.version };
  throw new Error(`Unexpected dependency ${id}`);
});
assert.ok(typeof energyFlowExports.EnergyFlowCard === "function");

const hacs = JSON.parse(read("hacs.json"));
assert.equal(typeof hacs.name, "string");
assert.ok(hacs.name.length > 0, "hacs.json must define a non-empty name");

const releaseRef = process.env.RELEASE_TAG || process.env.GITHUB_REF_NAME;
if (releaseRef && (process.env.GITHUB_EVENT_NAME === "release" || process.env.RELEASE_TAG)) {
  const normalizedTag = releaseRef.trim().replace(/^v/, "");
  assert.equal(
    normalizedTag,
    pkg.version,
    `Release tag (${normalizedTag}) does not match package.json version (${pkg.version})`
  );
}

const workflow = read(".github/workflows/release.yml");
assert.match(workflow, /actions\/checkout@v5/);
assert.match(workflow, /actions\/setup-node@v5/);
assert.match(workflow, /node-version: 24/);
assert.match(workflow, /gh release upload/);

console.log(`Verified v${pkg.version}: syntax, src/version.js, ${expectedCards.length} registrations, quarter interaction, Victron aggregation, and release workflow.`);