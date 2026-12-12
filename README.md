# ha-lovelace-cards

Personal Home Assistant Lovelace card bundle (`dist/ha-lovelace-cards.js`) built for my own energy, solar generation, battery, and dynamic tariff setup.

> **Note:** This repository is public, but **not intended or supported for general third-party use**. Entity IDs, assumptions (such as 16S LiFePO4, JK-BMS, Victron, and Zonneplan attribute shapes), thresholds, and layout choices are tailored to my own installation. Treat it as a reference at best, or copy and rewrite the code for your own stack.

## Bundle contents

* **`energy-flow-card`** — Live energy balance across Grid, Solar, Battery, and Home (including battery KPIs, `battery_idle_threshold_w`, and optional `ambient_glow` / `glow_intensity`).
* **`zonneplan-price-card`** — Quarter-hourly Zonneplan electricity prices with Today/Tomorrow sync, bare-price toggle, and cheapest window summary.
* **`zonneplan-sustainability-card`** — Expected renewable energy mix from Zonneplan forecast attributes.
* **`opwek-forecast-card`** — PV generation and daily forecast with history resampling.
* **`victron-efficiency-card`** — Inverter/battery efficiency and power across time-weighted buckets.

## Why this generally won't work out of the box for others

* No HACS stability contract or backwards-compatible config schema across releases.
* Hardcoded conventions around sign inversion (`invert_state`), cell counts (e.g. `16`-cell display math), and Zonneplan forecast paths.
* Breaking changes, missing fallbacks, and opinionated CSS are not managed via issues or PRs.

## Development & build

Source files live in `src/`; the generated bundle is `dist/ha-lovelace-cards.js` (do not edit by hand).

```bash
npm test
