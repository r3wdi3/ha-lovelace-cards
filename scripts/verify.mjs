import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

const bundle = read("dist/ha-lovelace-cards.js");
new vm.Script(bundle, { filename: "dist/ha-lovelace-cards.js" });
assert.match(bundle, new RegExp(`Home Assistant Energy Cards v${pkg.version.replaceAll(".", "\\.")}`));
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
for (const type of ["opwek-forecast-card", "zonneplan-price-card", "zonneplan-sustainability-card", "victron-efficiency-card"]) {
  assert.ok(registered.has(type), `${type} was not registered`);
}
assert.equal(context.window.customCards.length, 4, "Exactly four cards must be exposed in the picker");

const priceSource = read("src/cards/zonneplan-price-card.js");
for (const required of ["data-quarter-key", "selectedQuarterPanel", "cheapestWindow", "quarter-clear", "cheapBlockQuarters"]) {
  assert.ok(priceSource.includes(required), `Missing quarter-selection feature: ${required}`);
}
globalThis.HTMLElement = HTMLElementStub;
const priceFactory = new Function("__require", priceSource);
const priceExports = priceFactory((id) => {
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

const victronSource = read("src/cards/victron-efficiency-card.js");
const victronFactory = new Function("__require", victronSource);
const victronExports = victronFactory((id) => {
  if (id === "src/components/card-registry.js") return { registerCard() {} };
  throw new Error(`Unexpected dependency ${id}`);
});
const samples = [{ time: 0, value: 0 }, { time: 150000, value: 100 }];
assert.equal(victronExports.timeWeightedAverage(samples, 0, 300000), 50);
const standby = victronExports.aggregateHistory([{ time: 0, value: 91 }], [{ time: 0, value: 10 }], 0, 300000, 5, 50);
assert.equal(standby[0].efficiency, 0, "Efficiency must be zero below the power threshold");
const active = victronExports.aggregateHistory([{ time: 0, value: 91 }], [{ time: 0, value: 500 }], 0, 300000, 5, 50);
assert.equal(active[0].efficiency, 91, "Active efficiency must be retained");

const workflow = read(".github/workflows/release.yml");
assert.match(workflow, /actions\/checkout@v5/);
assert.match(workflow, /actions\/setup-node@v5/);
assert.match(workflow, /node-version: 24/);
assert.match(workflow, /gh release upload/);

console.log(`Verified v${pkg.version}: syntax, 4 registrations, quarter interaction, Victron aggregation, and release workflow.`);
