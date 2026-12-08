import assert from "node:assert/strict";
import { stat } from "node:fs/promises";
import { pathToFileURL } from "node:url";

class HTMLElementStub {}
const registry = new Map();

globalThis.HTMLElement = HTMLElementStub;
globalThis.window = globalThis;
globalThis.customCards = [];
globalThis.customElements = {
  define(type, element) {
    assert.equal(registry.has(type), false, `duplicate custom element: ${type}`);
    registry.set(type, element);
  },
  get(type) {
    return registry.get(type);
  },
};
Object.defineProperty(globalThis, "navigator", {
  value: { language: "nl-NL" },
  configurable: true,
});

const bundleUrl = pathToFileURL(new URL("../dist/ha-lovelace-cards.js", import.meta.url).pathname);
await import(`${bundleUrl.href}?verify=${Date.now()}`);

const expected = [
  "opwek-forecast-card",
  "zonneplan-price-card",
  "zonneplan-sustainability-card",
];

assert.deepEqual([...registry.keys()].sort(), [...expected].sort());
assert.deepEqual(globalThis.customCards.map((card) => card.type).sort(), [...expected].sort());
for (const type of expected) {
  assert.equal(typeof registry.get(type), "function", `${type} should register a constructor`);
}

const bundle = await stat(new URL("../dist/ha-lovelace-cards.js", import.meta.url));
assert.ok(bundle.size > 10_000, "bundle is unexpectedly small");
console.log(`Verified ${expected.length} card registrations in ${bundle.size} bytes.`);
