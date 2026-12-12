/* Home Assistant Energy Cards v1.5.1 | generated file: edit src/, not dist/ */
(() => {
  "use strict";
  const __modules = {
  "src/version.js": () => ({ VERSION: "1.5.1" }),
  "src/index.js": (__require) => {
const __exports = {};
/**
 * HA Lovelace Cards bundle entry point.
 * Add each new card here; the build produces one HACS-friendly file.
 */
__require("src/cards/opwek-forecast-card.js");
__require("src/cards/zonneplan-price-card.js");
__require("src/cards/zonneplan-sustainability-card.js");
__require("src/cards/victron-efficiency-card.js");
__require("src/cards/energy-flow-card.js");
const { ZONNEPLAN_CARD_VERSION } = __require("src/constants/zonneplan.js");
console.info(
  "%c HOME ASSISTANT ENERGY CARDS %c v" + ZONNEPLAN_CARD_VERSION + " ",
  "color:#07131f;background:#22d3ee;font-weight:700;padding:3px 6px;border-radius:4px 0 0 4px",
  "color:#e5e7eb;background:#334155;font-weight:700;padding:3px 6px;border-radius:0 4px 4px 0",
);
return __exports;
  },
  "src/components/card-registry.js": (__require) => {
 const __exports = {};
 /** Register a Lovelace custom element and expose it in the card picker. */
 function registerCard({ type, element, name, description, preview }) {
 if (!customElements.get(type)) {
 customElements.define(type, element);
 }
 
 window.customCards = window.customCards || [];
 if (!window.customCards.some((card) => card.type === type)) {
 const metadata = { type, name, description };
 if (preview !== undefined) metadata.preview = preview;
 window.customCards.push(metadata);
 }
 }
 Object.assign(__exports, { registerCard });
 return __exports;
  },
  "src/constants/zonneplan.js": (__require) => {
 const __exports = {};
 const ZONNEPLAN_CARD_VERSION = "1.3.1";
 const DEFAULT_TIME_ZONE = "Europe/Amsterdam";
 const DAY_EVENT = "zonneplan-energy-card-day-change";
 
 const SYMBOLS = Object.freeze({
 euro: "\u20ac",
 bullet: "\u00b7",
 dash: "\u2013",
 down: "\u2193",
 lightning: "\u26a1"
 });
 Object.assign(__exports, { ZONNEPLAN_CARD_VERSION, DEFAULT_TIME_ZONE, DAY_EVENT, SYMBOLS });
 return __exports;
  },
  "src/styles/zonneplan-base-style.js": (__require) => {
 const __exports = {};
 const BASE_STYLE = `
 :host {
 display: block;
 color: var(--primary-text-color, #f3f4f6);
 font-family: var(--paper-font-body1_-_font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
 --zp-card-bg: var(--ha-card-background, var(--card-background-color, #111827));
 --zp-panel: color-mix(in srgb, var(--secondary-background-color, #1f2937) 86%, transparent);
 --zp-border: color-mix(in srgb, var(--divider-color, #64748b) 52%, transparent);
 --zp-muted: var(--secondary-text-color, #9ca3af);
 --zp-grid: color-mix(in srgb, var(--divider-color, #64748b) 42%, transparent);
 }
 * { box-sizing: border-box; }
 ha-card {
 display: block;
 overflow: hidden;
 border: 1px solid var(--zp-border);
 border-radius: var(--ha-card-border-radius, 24px);
 background: var(--zp-card-bg);
 color: var(--primary-text-color, #f3f4f6);
 box-shadow: var(--ha-card-box-shadow, none);
 }
 button { font: inherit; }
 .shell { padding: 22px; }
 .header { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
 .identity { display: flex; align-items: center; min-width: 0; gap: 13px; }
 .icon {
 width: 43px; height: 43px; flex: 0 0 43px; border-radius: 14px;
 display: grid; place-items: center; font-size: 23px; line-height: 1;
 color: #fde047; background: rgba(250, 204, 21, .20);
 }
 .titles { min-width: 0; }
 .title { font-size: 18px; line-height: 1.2; font-weight: 760; letter-spacing: -.02em; }
 .subtitle { margin-top: 5px; color: var(--zp-muted); font-size: 13px; line-height: 1.3; }
 .day-selector {
 display: inline-grid; grid-template-columns: 1fr 1fr; gap: 3px; padding: 4px;
 border: 1px solid var(--zp-border); border-radius: 13px;
 background: var(--zp-panel); flex: 0 0 auto;
 }
 .day-button {
 min-width: 70px; min-height: 34px; padding: 7px 12px; border: 0; border-radius: 9px;
 color: var(--zp-muted); background: transparent; cursor: pointer; font-weight: 700;
 transition: color .16s ease, background .16s ease, opacity .16s ease;
 }
 .day-button.selected { color: var(--primary-text-color, #fff); background: rgba(148, 163, 184, .20); }
 .day-button:focus-visible { outline: 2px solid var(--primary-color, #38bdf8); outline-offset: 2px; }
 .day-button:disabled, .day-button.unavailable {
 color: var(--disabled-text-color, #667085); background: transparent; opacity: .40;
 cursor: not-allowed; filter: grayscale(1);
 }
 .day-button:disabled::after { content: ""; }
 .chart-heading { margin: 23px 0 7px; font-size: 14px; font-weight: 760; text-transform: capitalize; }
 .empty {
 min-height: 210px; display: grid; place-items: center; text-align: center;
 border-top: 1px solid var(--zp-grid); color: var(--zp-muted); padding: 32px;
 }
 .empty strong { display: block; margin-bottom: 7px; color: var(--primary-text-color, #f3f4f6); }
 .chart-wrap { position: relative; width: 100%; }
 svg { display: block; width: 100%; overflow: visible; }
 .axis-label { fill: var(--zp-muted); font-size: 11px; }
 .now-label { fill: var(--secondary-text-color, #cbd5e1); font-size: 10px; font-weight: 750; }
 .grid-line { stroke: var(--zp-grid); stroke-width: 1; vector-effect: non-scaling-stroke; }
 .now-line { stroke: var(--secondary-text-color, #94a3b8); stroke-width: 1; stroke-dasharray: 3 4; vector-effect: non-scaling-stroke; }
 .bare-line { fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
 @media (max-width: 520px) {
 .shell { padding: 18px 16px; }
 .header { align-items: flex-start; }
 .title { font-size: 17px; }
 .day-button { min-width: 63px; padding-inline: 9px; }
 }
 `;
 Object.assign(__exports, { BASE_STYLE });
 return __exports;
  },
  "src/utils/opwek.js": (__require) => {
 const __exports = {};
 function asArray(value) {
 if (Array.isArray(value)) return value.filter(Boolean);
 if (typeof value === "string" && value.trim()) return [value.trim()];
 return [];
 }
 
 function finiteNumber(value) {
 const number = Number(value);
 return Number.isFinite(number) ? number : null;
 }
 
 function clamp(value, min, max) {
 return Math.min(max, Math.max(min, value));
 }
 
 function escapeHtml(value) {
 return String(value == null ? "" : value)
 .replace(/&/g, "&amp;")
 .replace(/</g, "&lt;")
 .replace(/>/g, "&gt;")
 .replace(/"/g, "&quot;")
 .replace(/'/g, "&#039;");
 }
 
 function startOfLocalDay(date) {
 const result = new Date(date);
 result.setHours(0, 0, 0, 0);
 return result;
 }
 
 function addDays(date, days) {
 const result = new Date(date);
 result.setDate(result.getDate() + days);
 return result;
 }
 
 function sameLocalDay(left, right) {
 return left.getFullYear() === right.getFullYear()
 && left.getMonth() === right.getMonth()
 && left.getDate() === right.getDate();
 }
 
 function parseTimestamp(value) {
 if (value instanceof Date) return new Date(value.getTime());
 if (typeof value === "number") {
 const date = new Date(value > 100000000000 ? value : value * 1000);
 return Number.isNaN(date.getTime()) ? null : date;
 }
 if (typeof value !== "string") return null;
 const normalized = value.includes(" ") && !value.includes("T")
 ? value.replace(" ", "T")
 : value;
 const date = new Date(normalized);
 return Number.isNaN(date.getTime()) ? null : date;
 }
 
 function powerToWatts(value, unit) {
 const number = finiteNumber(value);
 if (number == null) return null;
 const normalized = String(unit || "W").trim().toLowerCase();
 if (normalized === "kw") return number * 1000;
 if (normalized === "mw") return number * 1000000;
 return number;
 }
 
 function energyToKwh(value, unit) {
 const number = finiteNumber(value);
 if (number == null) return null;
 const normalized = String(unit || "kWh").trim().toLowerCase();
 if (normalized === "wh") return number / 1000;
 if (normalized === "mwh") return number * 1000;
 return number;
 }
 
 function formatNumber(value, decimals) {
 if (!Number.isFinite(value)) return "--";
 return new Intl.NumberFormat(undefined, {
 minimumFractionDigits: decimals,
 maximumFractionDigits: decimals,
 }).format(value);
 }
 
 function formatEnergy(value) {
 if (!Number.isFinite(value)) return "--";
 const decimals = Math.abs(value) < 10 ? 2 : 1;
 return `${formatNumber(value, decimals)} kWh`;
 }
 
 function formatPower(value) {
 if (!Number.isFinite(value)) return "--";
 if (Math.abs(value) >= 1000) return `${formatNumber(value / 1000, 2)} kW`;
 return `${formatNumber(value, 0)} W`;
 }
 
 function formatAxisPower(value) {
 if (!Number.isFinite(value)) return "";
 if (value >= 1000) return `${formatNumber(value / 1000, value >= 10000 ? 0 : 1)} kW`;
 return `${formatNumber(value, 0)} W`;
 }
 
 function niceMaximum(value) {
 if (!Number.isFinite(value) || value <= 0) return 1000;
 const rough = value * 1.12;
 const magnitude = 10 ** Math.floor(Math.log10(rough));
 const normalized = rough / magnitude;
 const step = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
 return step * magnitude;
 }
 
 function pathFromPoints(points, xScale, yScale) {
 if (!points.length) return "";
 return points.map((point, index) => {
 const command = index === 0 ? "M" : "L";
 return `${command}${xScale(point.x.getTime()).toFixed(2)},${yScale(point.y).toFixed(2)}`;
 }).join(" ");
 }
 
 function nearestPoint(points, timestamp) {
 if (!points.length) return null;
 let nearest = points[0];
 let distance = Math.abs(points[0].x.getTime() - timestamp);
 for (let index = 1; index < points.length; index += 1) {
 const nextDistance = Math.abs(points[index].x.getTime() - timestamp);
 if (nextDistance < distance) {
 nearest = points[index];
 distance = nextDistance;
 }
 }
 return nearest;
 }
 Object.assign(__exports, { asArray, finiteNumber, clamp, escapeHtml, startOfLocalDay, addDays, sameLocalDay, parseTimestamp, powerToWatts, energyToKwh, formatNumber, formatEnergy, formatPower, formatAxisPower, niceMaximum, pathFromPoints, nearestPoint });
 return __exports;
  },
  "src/utils/zonneplan.js": (__require) => {
 const __exports = {};
 const { DEFAULT_TIME_ZONE, SYMBOLS } = __require("src/constants/zonneplan.js");
 function boolValue(value, fallback) {
 if (value === undefined || value === null) return fallback;
 if (typeof value === "boolean") return value;
 if (typeof value === "string") return !["false", "off", "no", "0"].includes(value.toLowerCase());
 return Boolean(value);
 }
 
 function numValue(value, fallback) {
 const parsed = Number(value);
 return Number.isFinite(parsed) ? parsed : fallback;
 }
 
 function getPath(source, path) {
 if (!source || !path) return undefined;
 return String(path).split(".").reduce((value, key) => value == null ? undefined : value[key], source);
 }
 
 function safeDate(value) {
 if (value instanceof Date) return Number.isFinite(value.getTime()) ? value : null;
 if (typeof value !== "string" && typeof value !== "number") return null;
 const result = new Date(value);
 return Number.isFinite(result.getTime()) ? result : null;
 }
 
 function localeFor(hass, configured) {
 return configured || hass?.locale?.language || navigator.language || "nl-NL";
 }
 
 function partsInZone(date, timeZone) {
 const parts = new Intl.DateTimeFormat("en-CA", {
 timeZone,
 year: "numeric",
 month: "2-digit",
 day: "2-digit",
 hour: "2-digit",
 minute: "2-digit",
 hourCycle: "h23"
 }).formatToParts(date);
 const values = {};
 for (const part of parts) {
 if (part.type !== "literal") values[part.type] = part.value;
 }
 return values;
 }
 
 function dayKey(date, timeZone) {
 const p = partsInZone(date, timeZone);
 return `${p.year}-${p.month}-${p.day}`;
 }
 
 function tomorrowKey(now, timeZone) {
 const p = partsInZone(now, timeZone);
 const noonUtc = new Date(Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day) + 1, 12, 0, 0));
 return noonUtc.toISOString().slice(0, 10);
 }
 
 function minuteOfDay(date, timeZone) {
 const p = partsInZone(date, timeZone);
 return Number(p.hour) * 60 + Number(p.minute);
 }
 
 function formatTime(date, locale, timeZone) {
 return new Intl.DateTimeFormat(locale, {
 timeZone,
 hour: "2-digit",
 minute: "2-digit",
 hour12: false
 }).format(date);
 }
 
 function formatDay(date, locale, timeZone) {
 return new Intl.DateTimeFormat(locale, {
 timeZone,
 weekday: "long",
 day: "numeric",
 month: "long"
 }).format(date);
 }
 
 function escapeHtml(value) {
 return String(value ?? "")
 .replaceAll("&", "&amp;")
 .replaceAll("<", "&lt;")
 .replaceAll(">", "&gt;")
 .replaceAll('"', "&quot;")
 .replaceAll("'", "&#039;");
 }
 
 function normalizePriceConfig(config) {
 return {
 entity: config.entity,
 title: config.title || "Stroomprijzen",
 subtitle: config.subtitle || `Zonneplan ${SYMBOLS.bullet} per kwartier`,
 locale: config.locale,
 timeZone: config.time_zone || DEFAULT_TIME_ZONE,
 decimals: Math.max(0, Math.min(6, Math.trunc(numValue(config.decimals, 3)))),
 chartHeight: Math.max(180, numValue(config.chart_height, 255)),
 showLegend: boolValue(config.show_legend, true),
 showBarePrice: boolValue(config.show_bare_price, true),
 barePriceDefault: boolValue(config.bare_price_default, false),
 syncId: config.sync_id || "zonneplan-energy",
 forecastAttribute: config.forecast_attribute || "forecast",
 startPath: config.start_path || "start_date",
 endPath: config.end_path || "end_date",
 includedPath: config.included_price_path || "price_tax_included.amount",
 barePath: config.bare_price_path || "price_tax_excluded.amount",
 amountDivisor: numValue(config.amount_divisor, 10000000),
 intervalMinutes: Math.max(1, numValue(config.interval_minutes, 15)),
 cheapBlockQuarters: Math.max(1, Math.trunc(numValue(config.cheap_block_quarters, 4))),
 limits: {
 cheap: numValue(config.price_limits?.cheap_below, 0.28),
 normal: numValue(config.price_limits?.normal_below, 0.38),
 high: numValue(config.price_limits?.high_below, 0.42)
 },
 colors: {
 cheap: config.colors?.cheap || "#22c55e",
 normal: config.colors?.normal || "#facc15",
 high: config.colors?.high || "#fb923c",
 expensive: config.colors?.expensive || "#f43f5e",
 bare: config.colors?.bare || "#e5e7eb"
 }
 };
 }
 
 function normalizeSustainabilityConfig(config) {
 return {
 entity: config.entity,
 title: config.title || "Duurzaamheid",
 subtitle: config.subtitle || "Verwachte duurzame energiemix",
 locale: config.locale,
 timeZone: config.time_zone || DEFAULT_TIME_ZONE,
 chartHeight: Math.max(140, numValue(config.chart_height, 170)),
 fillOpacity: Math.max(0, Math.min(1, numValue(config.fill_opacity, 0.16))),
 showDaySelector: boolValue(config.show_day_selector, false),
 syncId: config.sync_id || "zonneplan-energy",
 forecastAttribute: config.forecast_attribute || "forecast",
 startPath: config.start_path || "start_date",
 endPath: config.end_path || "end_date",
 sustainabilityPath: config.sustainability_path || "sustainability_score.permille",
 sustainabilityDivisor: numValue(config.sustainability_divisor, 10),
 intervalMinutes: Math.max(1, numValue(config.interval_minutes, 15)),
 color: config.colors?.sustainability || "#22d3ee"
 };
 }
 
 function pricePoints(entity, config) {
 const forecast = entity?.attributes?.[config.forecastAttribute];
 if (!Array.isArray(forecast)) return [];
 return forecast.map((item) => {
 const start = safeDate(getPath(item, config.startPath));
 const explicitEnd = safeDate(getPath(item, config.endPath));
 const priceRaw = Number(getPath(item, config.includedPath));
 const bareRaw = Number(getPath(item, config.barePath));
 if (!start || !Number.isFinite(priceRaw) || !config.amountDivisor) return null;
 return {
 start,
 end: explicitEnd || new Date(start.getTime() + config.intervalMinutes * 60000),
 price: priceRaw / config.amountDivisor,
 bare: Number.isFinite(bareRaw) ? bareRaw / config.amountDivisor : null,
 source: item
 };
 }).filter(Boolean).sort((a, b) => a.start - b.start);
 }
 
 function sustainabilityPoints(entity, config) {
 const forecast = entity?.attributes?.[config.forecastAttribute];
 if (!Array.isArray(forecast)) return [];
 return forecast.map((item) => {
 const start = safeDate(getPath(item, config.startPath));
 const scoreRaw = Number(getPath(item, config.sustainabilityPath));
 if (!start || !Number.isFinite(scoreRaw) || !config.sustainabilityDivisor) return null;
 const score = scoreRaw / config.sustainabilityDivisor;
 if (!Number.isFinite(score) || score < 0 || score > 100) return null;
 return { start, score, source: item };
 }).filter(Boolean).sort((a, b) => a.start - b.start);
 }
 
 function forecastHasDay(entity, forecastAttribute, startPath, key, timeZone) {
 const forecast = entity?.attributes?.[forecastAttribute];
 if (!Array.isArray(forecast)) return false;
 return forecast.some((item) => {
 const start = safeDate(getPath(item, startPath));
 return start && dayKey(start, timeZone) === key;
 });
 }
 
 function priceCategory(value, limits) {
 if (value < limits.cheap) return "cheap";
 if (value < limits.normal) return "normal";
 if (value < limits.high) return "high";
 return "expensive";
 }
 
 function niceMaximum(value) {
 if (!(value > 0)) return 1;
 const rough = value / 4;
 const power = 10 ** Math.floor(Math.log10(rough));
 const scaled = rough / power;
 const step = (scaled <= 1 ? 1 : scaled <= 2 ? 2 : scaled <= 2.5 ? 2.5 : scaled <= 5 ? 5 : 10) * power;
 return Math.ceil(value / step) * step;
 }
 
 function currentPoint(points, now) {
 return points.find((point) => point.start <= now && now < point.end) || null;
 }
 Object.assign(__exports, { boolValue, numValue, getPath, safeDate, localeFor, partsInZone, dayKey, tomorrowKey, minuteOfDay, formatTime, formatDay, escapeHtml, normalizePriceConfig, normalizeSustainabilityConfig, pricePoints, sustainabilityPoints, forecastHasDay, priceCategory, niceMaximum, currentPoint });
 return __exports;
  },
  "src/cards/opwek-forecast-card.js": (__require) => {
 const __exports = {};
 const { registerCard } = __require("src/components/card-registry.js");
 const {
 asArray,
 finiteNumber,
 clamp,
 escapeHtml,
 startOfLocalDay,
 addDays,
 sameLocalDay,
 parseTimestamp,
 powerToWatts,
 energyToKwh,
 formatNumber,
 formatEnergy,
 formatPower,
 formatAxisPower,
 niceMaximum,
 pathFromPoints,
 nearestPoint,
 } = __require("src/utils/opwek.js");
 const OPWEK_FORECAST_CARD_VERSION = "1.3.1";
 
 class OpwekForecastCard extends HTMLElement {
 constructor() {
 super();
 this.attachShadow({ mode: "open" });
 this._config = null;
 this._hass = null;
 this._day = "today";
 this._actualPoints = [];
 this._historyError = "";
 this._loadingHistory = false;
 this._refreshTimer = null;
 this._refreshPromise = null;
 this._lastStateSignature = "";
 this._gradientId = `forecast-area-${Math.random().toString(36).slice(2, 9)}`;
 }
 
 static getStubConfig() {
 return {
 title: "Opwek & voorspelling",
 actual_entity: "sensor.huawei_sun2000_power_total",
 daily_energy_entity: "sensor.huawei_pv_opbrengst_vandaag",
 forecast_today_entities: [
 "sensor.solar_forecast_voorkant_energy_production_today",
 "sensor.solar_forecast_zijkant_energy_production_today",
 ],
 forecast_tomorrow_entities: [
 "sensor.solar_forecast_voorkant_energy_production_tomorrow",
 "sensor.solar_forecast_zijkant_energy_production_tomorrow",
 ],
 refresh_interval: 600,
 resample_minutes: 30,
 };
 }
 
 setConfig(config) {
 if (!config || !config.actual_entity) {
 throw new Error("actual_entity is verplicht");
 }
 
 const todayEntities = asArray(config.forecast_today_entities);
 const tomorrowEntities = asArray(config.forecast_tomorrow_entities);
 const legacyEntities = asArray(config.forecast_entities);
 if (!todayEntities.length && !tomorrowEntities.length && !legacyEntities.length) {
 throw new Error("Configureer forecast_today_entities, forecast_tomorrow_entities of forecast_entities");
 }
 
 this._config = {
 title: "Opwek & voorspelling",
 subtitle: "Huawei + Open-Meteo",
 daily_energy_entity: "sensor.huawei_pv_opbrengst_vandaag",
 refresh_interval: 600,
 resample_minutes: 30,
 chart_height: 310,
 actual_color: "#d6a552",
 forecast_color: "#55d6ff",
 accent_color: "#f2bd4f",
 show_live_details: true,
 ...config,
 forecast_today_entities: todayEntities,
 forecast_tomorrow_entities: tomorrowEntities,
 forecast_entities: legacyEntities,
 };
 
 this._day = "today";
 this._actualPoints = [];
 this._historyError = "";
 this._restartTimer();
 this._render();
 this._requestRefresh(true);
 }
 
 set hass(hass) {
 this._hass = hass;
 if (!this._config) return;
 
 const signature = this._stateSignature();
 const firstLoad = !this._lastStateSignature;
 if (signature !== this._lastStateSignature) {
 this._lastStateSignature = signature;
 this._render();
 }
 if (firstLoad) this._requestRefresh(true);
 }
 
 getCardSize() {
 return 7;
 }
 
 connectedCallback() {
 this._restartTimer();
 this._requestRefresh(true);
 }
 
 disconnectedCallback() {
 if (this._refreshTimer) window.clearInterval(this._refreshTimer);
 this._refreshTimer = null;
 }
 
 _restartTimer() {
 if (this._refreshTimer) window.clearInterval(this._refreshTimer);
 if (!this.isConnected || !this._config) return;
 const seconds = Math.max(30, finiteNumber(this._config.refresh_interval) || 600);
 this._refreshTimer = window.setInterval(() => this._requestRefresh(true), seconds * 1000);
 }
 
 _stateSignature() {
 if (!this._hass || !this._config) return "";
 const ids = [
 this._config.actual_entity,
 this._config.daily_energy_entity,
 ...this._allForecastEntityIds(),
 ].filter(Boolean);
 return ids.map((id) => {
 const state = this._hass.states[id];
 return state ? `${id}:${state.state}:${state.last_updated || ""}` : `${id}:missing`;
 }).join("|");
 }
 
 _allForecastEntityIds() {
 const ids = [
 ...this._config.forecast_today_entities,
 ...this._config.forecast_tomorrow_entities,
 ...this._config.forecast_entities,
 ];
 return [...new Set(ids)];
 }
 
 _forecastIdsForDay(day) {
 const explicit = day === "today"
 ? this._config.forecast_today_entities
 : this._config.forecast_tomorrow_entities;
 if (explicit.length) return explicit;
 
 const suffix = day === "today" ? "today" : "tomorrow";
 const matching = this._config.forecast_entities.filter((id) => {
 const normalized = id.toLowerCase();
 return normalized.includes(`_${suffix}`) || normalized.endsWith(suffix);
 });
 return matching.length ? matching : this._config.forecast_entities;
 }
 
 _dayRange(day) {
 const today = startOfLocalDay(new Date());
 const start = day === "tomorrow" ? addDays(today, 1) : today;
 return { start, end: addDays(start, 1) };
 }
 
 _forecastPoints(day = null) {
 if (!this._hass) return [];
 const entityIds = day ? this._forecastIdsForDay(day) : this._allForecastEntityIds();
 const totals = new Map();
 
 entityIds.forEach((id) => {
 const state = this._hass.states[id];
 const watts = state && state.attributes ? state.attributes.watts : null;
 if (!watts || typeof watts !== "object") return;
 
 Object.entries(watts).forEach(([rawTimestamp, rawPower]) => {
 const date = parseTimestamp(rawTimestamp);
 const power = finiteNumber(rawPower);
 if (!date || power == null) return;
 const timestamp = date.getTime();
 totals.set(timestamp, (totals.get(timestamp) || 0) + power);
 });
 });
 
 return [...totals.entries()]
 .map(([timestamp, power]) => ({ x: new Date(timestamp), y: Math.max(0, power) }))
 .sort((left, right) => left.x - right.x);
 }
 
 _forecastPointsForDay(day) {
 const range = this._dayRange(day);
 return this._forecastPoints(day).filter((point) => point.x >= range.start && point.x < range.end);
 }
 
 _expectedEnergy(day, points) {
 if (!this._hass) return null;
 const ids = this._forecastIdsForDay(day);
 let total = 0;
 let count = 0;
 
 ids.forEach((id) => {
 const state = this._hass.states[id];
 if (!state) return;
 const energy = energyToKwh(state.state, state.attributes && state.attributes.unit_of_measurement);
 if (energy == null) return;
 total += energy;
 count += 1;
 });
 
 if (count) return total;
 return this._integrateForecast(points, day);
 }
 
 _integrateForecast(points, day) {
 if (!points.length) return null;
 const range = this._dayRange(day);
 const sorted = points.slice().sort((left, right) => left.x - right.x);
 const bounded = [];
 
 if (sorted[0].x.getTime() > range.start.getTime()) {
 bounded.push({ x: range.start, y: 0 });
 }
 bounded.push(...sorted);
 if (sorted[sorted.length - 1].x.getTime() < range.end.getTime()) {
 bounded.push({ x: range.end, y: 0 });
 }
 
 let wattHours = 0;
 for (let index = 1; index < bounded.length; index += 1) {
 const left = bounded[index - 1];
 const right = bounded[index];
 const hours = (right.x.getTime() - left.x.getTime()) / 3600000;
 if (hours <= 0 || hours > 6) continue;
 wattHours += ((left.y + right.y) / 2) * hours;
 }
 return wattHours / 1000;
 }
 
 _actualEnergyToday() {
 if (!this._hass || !this._config.daily_energy_entity) return null;
 const state = this._hass.states[this._config.daily_energy_entity];
 if (!state) return null;
 return energyToKwh(state.state, state.attributes && state.attributes.unit_of_measurement);
 }
 
 _actualPowerNow() {
 if (!this._hass) return null;
 const state = this._hass.states[this._config.actual_entity];
 if (!state) return null;
 return powerToWatts(state.state, state.attributes && state.attributes.unit_of_measurement);
 }
 
 async _requestRefresh(fetchHistory) {
 if (!this._config || !this._hass) return;
 if (this._refreshPromise) return this._refreshPromise;
 
 this._refreshPromise = this._refresh(fetchHistory)
 .catch((error) => {
 this._historyError = error && error.message ? error.message : String(error);
 this._loadingHistory = false;
 this._render();
 })
 .finally(() => {
 this._refreshPromise = null;
 });
 return this._refreshPromise;
 }
 
 async _refresh(fetchHistory) {
 const requestedDay = this._day;
 if (fetchHistory && requestedDay === "today") {
 this._loadingHistory = true;
 this._render();
 try {
 const points = await this._loadActualHistory();
 if (this._day === requestedDay) {
 this._actualPoints = points;
 this._historyError = "";
 }
 } catch (error) {
 if (this._day === requestedDay) {
 this._actualPoints = [];
 this._historyError = error && error.message ? error.message : String(error);
 }
 }
 this._loadingHistory = false;
 } else if (requestedDay === "tomorrow") {
 this._actualPoints = [];
 this._historyError = "";
 }
 this._render();
 }
 
 async _loadActualHistory() {
 if (!this._hass || typeof this._hass.callApi !== "function") return [];
 const range = this._dayRange("today");
 const now = new Date();
 const end = now < range.end ? now : range.end;
 const entity = this._config.actual_entity;
 const url = `history/period/${range.start.toISOString()}`
 + `?filter_entity_id=${encodeURIComponent(entity)}`
 + `&end_time=${encodeURIComponent(end.toISOString())}`
 + "&no_attributes";
 const response = await this._hass.callApi("GET", url);
 const states = Array.isArray(response) && Array.isArray(response[0]) ? response[0] : [];
 const unit = this._hass.states[entity]
 && this._hass.states[entity].attributes
 && this._hass.states[entity].attributes.unit_of_measurement;
 
 const samples = states.map((item) => {
 const timestamp = parseTimestamp(item.last_changed || item.last_updated || item.lu);
 const watts = powerToWatts(item.state != null ? item.state : item.s, unit);
 return timestamp && watts != null ? { x: timestamp, y: Math.max(0, watts) } : null;
 }).filter(Boolean).sort((left, right) => left.x - right.x);
 
 return this._resampleHistory(samples, range.start, end);
 }
 
 _resampleHistory(samples, start, end) {
 if (!samples.length || end <= start) return [];
 const minutes = clamp(finiteNumber(this._config.resample_minutes) || 30, 5, 120);
 const binMs = minutes * 60 * 1000;
 const result = [];
 let sampleIndex = 0;
 let currentValue = 0;
 
 while (sampleIndex < samples.length && samples[sampleIndex].x <= start) {
 currentValue = samples[sampleIndex].y;
 sampleIndex += 1;
 }
 
 for (let binStartMs = start.getTime(); binStartMs < end.getTime(); binStartMs += binMs) {
 const binEndMs = Math.min(binStartMs + binMs, end.getTime());
 let cursor = binStartMs;
 let weighted = 0;
 let covered = 0;
 
 while (sampleIndex < samples.length && samples[sampleIndex].x.getTime() < binEndMs) {
 const changeMs = Math.max(cursor, samples[sampleIndex].x.getTime());
 if (changeMs > cursor) {
 weighted += currentValue * (changeMs - cursor);
 covered += changeMs - cursor;
 }
 currentValue = samples[sampleIndex].y;
 cursor = changeMs;
 sampleIndex += 1;
 }
 
 if (binEndMs > cursor) {
 weighted += currentValue * (binEndMs - cursor);
 covered += binEndMs - cursor;
 }
 
 if (covered > 0) {
 result.push({
 x: new Date((binStartMs + binEndMs) / 2),
 y: weighted / covered,
 start: new Date(binStartMs),
 end: new Date(binEndMs),
 });
 }
 }
 return result;
 }
 
 _model() {
 const forecast = this._forecastPointsForDay(this._day);
 const tomorrowPoints = this._forecastPointsForDay("tomorrow");
 const expected = this._expectedEnergy(this._day, forecast);
 const actualEnergy = this._day === "today" ? this._actualEnergyToday() : null;
 const progress = this._day === "today" && actualEnergy != null && expected != null && expected > 0
 ? (actualEnergy / expected) * 100
 : null;
 const now = new Date();
 const forecastNow = this._day === "today" ? nearestPoint(forecast, now.getTime()) : null;
 const forecastPeak = forecast.length ? Math.max(...forecast.map((point) => point.y)) : null;
 const tomorrowExpected = this._expectedEnergy("tomorrow", tomorrowPoints);
 const tomorrowAvailable = tomorrowPoints.length > 0 || tomorrowExpected != null;
 
 return {
 forecast,
 actual: this._day === "today" ? this._actualPoints : [],
 expected,
 actualEnergy,
 progress,
 actualPower: this._day === "today" ? this._actualPowerNow() : null,
 forecastNow: forecastNow ? forecastNow.y : null,
 forecastPeak,
 tomorrowAvailable,
 };
 }
 
 _render() {
 if (!this.shadowRoot) return;
 if (!this._config) {
 this.shadowRoot.innerHTML = "";
 return;
 }
 
 if (!this._hass) {
 this.shadowRoot.innerHTML = `<ha-card><div class="initial">Wachten op Home Assistant...</div></ha-card>${this._styles()}`;
 return;
 }
 
 let activeModel = this._model();
 if (this._day === "tomorrow" && !activeModel.tomorrowAvailable) {
 this._day = "today";
 activeModel = this._model();
 }
 const tomorrowDisabled = !activeModel.tomorrowAvailable;
 const chart = this._chartMarkup(activeModel);
 const progressText = Number.isFinite(activeModel.progress)
 ? `${formatNumber(activeModel.progress, 0)}%`
 : "--";
 const progressClass = Number.isFinite(activeModel.progress) && activeModel.progress >= 100 ? " complete" : "";
 const actualSub = this._day === "today" ? "Werkelijke dagopbrengst" : "Nog niet beschikbaar";
 const progressSub = this._day === "today" ? "Van de dagverwachting" : "Na productie beschikbaar";
 const tomorrowTitle = tomorrowDisabled ? "Nog geen voorspelling voor morgen" : "Toon morgen";
 
 this.shadowRoot.innerHTML = `
 ${this._styles()}
 <ha-card>
 <div class="card-shell">
 <header>
 <div class="heading">
 <div class="sun-mark" aria-hidden="true">&#9728;</div>
 <div>
 <h2>${escapeHtml(this._config.title)}</h2>
 <p>${escapeHtml(this._config.subtitle)}</p>
 </div>
 </div>
 <div class="day-switch" role="group" aria-label="Dagselectie">
 <button class="day-button ${this._day === "today" ? "active" : ""}" data-day="today">Vandaag</button>
 <button class="day-button ${this._day === "tomorrow" ? "active" : ""}" data-day="tomorrow" ${tomorrowDisabled ? "disabled" : ""} title="${tomorrowTitle}">Morgen</button>
 </div>
 </header>
 
 <section class="stats" aria-label="Dagopbrengst">
 <article class="stat actual-stat">
 <span class="stat-label">Vandaag opgewekt</span>
 <strong>${this._day === "today" ? formatEnergy(activeModel.actualEnergy) : "--"}</strong>
 <small>${actualSub}</small>
 </article>
 <article class="stat forecast-stat">
 <span class="stat-label">Verwacht totaal</span>
 <strong>${formatEnergy(activeModel.expected)}</strong>
 <small>${this._day === "today" ? "Voorspelling voor vandaag" : "Voorspelling voor morgen"}</small>
 </article>
 <article class="stat progress-stat${progressClass}">
 <span class="stat-label">Voortgang</span>
 <strong>${progressText}</strong>
 <small>${progressSub}</small>
 </article>
 </section>
 
 <section class="chart-section">
 <div class="chart-heading">
 <div class="legend">
 <span><i class="legend-bar"></i>Werkelijke opwek</span>
 <span><i class="legend-line"></i>Verwachte opwek</span>
 </div>
 ${this._loadingHistory ? '<span class="loading">Historie laden...</span>' : ""}
 </div>
 ${chart}
 ${this._historyError ? `<div class="warning">Werkelijke historie kon niet worden geladen: ${escapeHtml(this._historyError)}</div>` : ""}
 </section>
 
 ${this._config.show_live_details === false ? "" : `
 <footer class="live-details">
 <span><b>Nu</b>${formatPower(activeModel.actualPower)}</span>
 <span><b>Verwacht nu</b>${formatPower(activeModel.forecastNow)}</span>
 <span><b>Voorspelde piek</b>${formatPower(activeModel.forecastPeak)}</span>
 </footer>
 `}
 </div>
 </ha-card>
 `;
 
 this._attachEvents(activeModel);
 }
 
 _chartMarkup(model) {
 const height = clamp(finiteNumber(this._config.chart_height) || 310, 220, 500);
 const width = 1000;
 const plot = { left: 74, right: 24, top: 18, bottom: 45 };
 const plotWidth = width - plot.left - plot.right;
 const plotHeight = height - plot.top - plot.bottom;
 const range = this._dayRange(this._day);
 const startMs = range.start.getTime();
 const endMs = range.end.getTime();
 const values = [
 ...model.forecast.map((point) => point.y),
 ...model.actual.map((point) => point.y),
 ];
 const yMax = niceMaximum(values.length ? Math.max(...values) : 0);
 const xScale = (timestamp) => plot.left + ((timestamp - startMs) / (endMs - startMs)) * plotWidth;
 const yScale = (value) => plot.top + plotHeight - (clamp(value, 0, yMax) / yMax) * plotHeight;
 const forecastPath = pathFromPoints(model.forecast, xScale, yScale);
 const areaPath = forecastPath
 ? `${forecastPath} L${xScale(model.forecast[model.forecast.length - 1].x.getTime()).toFixed(2)},${(plot.top + plotHeight).toFixed(2)} L${xScale(model.forecast[0].x.getTime()).toFixed(2)},${(plot.top + plotHeight).toFixed(2)} Z`
 : "";
 
 const grid = [];
 for (let index = 0; index <= 4; index += 1) {
 const value = (yMax / 4) * index;
 const y = yScale(value);
 grid.push(`<line class="grid-line" x1="${plot.left}" y1="${y}" x2="${width - plot.right}" y2="${y}"></line>`);
 grid.push(`<text class="axis-label y-label" x="${plot.left - 12}" y="${y + 4}" text-anchor="end">${escapeHtml(formatAxisPower(value))}</text>`);
 }
 
 const xLabels = [0, 6, 12, 18, 24].map((hour) => {
 const timestamp = startMs + (hour / 24) * (endMs - startMs);
 const x = xScale(timestamp);
 return `<text class="axis-label" x="${x}" y="${height - 14}" text-anchor="${hour === 0 ? "start" : hour === 24 ? "end" : "middle"}">${String(hour).padStart(2, "0")}:00</text>`;
 }).join("");
 
 const minutes = clamp(finiteNumber(this._config.resample_minutes) || 30, 5, 120);
 const nominalBarWidth = (minutes / (24 * 60)) * plotWidth;
 const bars = model.actual.map((point) => {
 const x = xScale(point.x.getTime());
 const y = yScale(point.y);
 const barWidth = Math.max(2, nominalBarWidth * 0.72);
 const barHeight = plot.top + plotHeight - y;
 return `<rect class="actual-bar" x="${(x - barWidth / 2).toFixed(2)}" y="${y.toFixed(2)}" width="${barWidth.toFixed(2)}" height="${Math.max(0, barHeight).toFixed(2)}" rx="3"></rect>`;
 }).join("");
 
 const now = new Date();
 const nowLine = this._day === "today" && now >= range.start && now < range.end
 ? `<line class="now-line" x1="${xScale(now.getTime())}" y1="${plot.top}" x2="${xScale(now.getTime())}" y2="${plot.top + plotHeight}"></line><text class="now-label" x="${xScale(now.getTime())}" y="${plot.top + 11}" text-anchor="middle">NU</text>`
 : "";
 
 const empty = !model.forecast.length && !model.actual.length
 ? `<div class="empty">Geen grafiekgegevens voor ${this._day === "today" ? "vandaag" : "morgen"}.</div>`
 : "";
 
 return `
 <div class="chart-wrap" style="--chart-height:${height}px">
 <svg class="chart" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="Werkelijke en verwachte zonneopwek">
 <defs>
 <linearGradient id="${this._gradientId}" x1="0" y1="0" x2="0" y2="1">
 <stop offset="0%" stop-color="${escapeHtml(this._config.forecast_color)}" stop-opacity="0.22"></stop>
 <stop offset="100%" stop-color="${escapeHtml(this._config.forecast_color)}" stop-opacity="0"></stop>
 </linearGradient>
 </defs>
 <g>${grid.join("")}</g>
 ${areaPath ? `<path class="forecast-area" fill="url(#${this._gradientId})" d="${areaPath}"></path>` : ""}
 <g>${bars}</g>
 ${forecastPath ? `<path class="forecast-line" d="${forecastPath}"></path>` : ""}
 ${nowLine}
 <g>${xLabels}</g>
 <rect class="chart-hit" x="${plot.left}" y="${plot.top}" width="${plotWidth}" height="${plotHeight}" data-start="${startMs}" data-end="${endMs}" data-left="${plot.left}" data-width="${plotWidth}"></rect>
 </svg>
 <div class="tooltip" hidden></div>
 ${empty}
 </div>
 `;
 }
 
 _attachEvents(model) {
 this.shadowRoot.querySelectorAll(".day-button").forEach((button) => {
 button.addEventListener("click", () => {
 const day = button.dataset.day;
 if (!day || button.disabled || day === this._day) return;
 this._day = day;
 this._actualPoints = [];
 this._render();
 this._requestRefresh(day === "today");
 });
 });
 
 const hit = this.shadowRoot.querySelector(".chart-hit");
 const tooltip = this.shadowRoot.querySelector(".tooltip");
 const wrapper = this.shadowRoot.querySelector(".chart-wrap");
 if (!hit || !tooltip || !wrapper) return;
 
 hit.addEventListener("pointermove", (event) => {
 const svg = hit.ownerSVGElement;
 const svgRect = svg.getBoundingClientRect();
 const wrapperRect = wrapper.getBoundingClientRect();
 const viewX = ((event.clientX - svgRect.left) / svgRect.width) * 1000;
 const plotLeft = Number(hit.dataset.left);
 const plotWidth = Number(hit.dataset.width);
 const ratio = clamp((viewX - plotLeft) / plotWidth, 0, 1);
 const timestamp = Number(hit.dataset.start) + ratio * (Number(hit.dataset.end) - Number(hit.dataset.start));
 const forecast = nearestPoint(model.forecast, timestamp);
 const actual = nearestPoint(model.actual, timestamp);
 const time = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(new Date(timestamp));
 tooltip.innerHTML = `
 <b>${escapeHtml(time)}</b>
 <span><i class="tip-actual"></i>Werkelijk: ${formatPower(actual && actual.y)}</span>
 <span><i class="tip-forecast"></i>Verwacht: ${formatPower(forecast && forecast.y)}</span>
 `;
 tooltip.hidden = false;
 const desiredLeft = event.clientX - wrapperRect.left + 14;
 tooltip.style.left = `${clamp(desiredLeft, 8, Math.max(8, wrapperRect.width - 190))}px`;
 tooltip.style.top = `${clamp(event.clientY - wrapperRect.top - 54, 8, Math.max(8, wrapperRect.height - 96))}px`;
 });
 
 hit.addEventListener("pointerleave", () => {
 tooltip.hidden = true;
 });
 }
 
 _styles() {
 const actual = escapeHtml(this._config ? this._config.actual_color : "#d6a552");
 const forecast = escapeHtml(this._config ? this._config.forecast_color : "#55d6ff");
 const accent = escapeHtml(this._config ? this._config.accent_color : "#f2bd4f");
 return `
 <style>
 :host {
 display: block;
 --actual: ${actual};
 --forecast: ${forecast};
 --accent: ${accent};
 --surface: color-mix(in srgb, var(--card-background-color, #111827) 92%, white 8%);
 --surface-strong: color-mix(in srgb, var(--card-background-color, #111827) 84%, white 16%);
 --muted: var(--secondary-text-color, #94a3b8);
 --text: var(--primary-text-color, #f8fafc);
 --divider: color-mix(in srgb, var(--divider-color, #334155) 65%, transparent 35%);
 }
 * { box-sizing: border-box; }
 ha-card {
 overflow: hidden;
 color: var(--text);
 background:
 radial-gradient(circle at 5% 0%, color-mix(in srgb, var(--accent) 12%, transparent 88%), transparent 34%),
 var(--ha-card-background, var(--card-background-color, #111827));
 }
 .card-shell { padding: 22px; }
 .initial { padding: 28px; color: var(--muted); }
 header {
 display: flex;
 align-items: center;
 justify-content: space-between;
 gap: 18px;
 margin-bottom: 18px;
 }
 .heading { display: flex; align-items: center; gap: 12px; min-width: 0; }
 .sun-mark {
 display: grid;
 place-items: center;
 width: 42px;
 height: 42px;
 flex: 0 0 42px;
 border-radius: 14px;
 color: var(--accent);
 background: color-mix(in srgb, var(--accent) 13%, transparent 87%);
 box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 23%, transparent 77%);
 font-size: 25px;
 }
 h2 { margin: 0; font-size: 20px; line-height: 1.2; font-weight: 720; letter-spacing: -0.02em; }
 header p { margin: 4px 0 0; color: var(--muted); font-size: 12px; }
 .day-switch {
 display: flex;
 gap: 4px;
 padding: 4px;
 border-radius: 12px;
 background: color-mix(in srgb, var(--surface-strong) 85%, transparent 15%);
 border: 1px solid var(--divider);
 }
 .day-button {
 border: 0;
 border-radius: 9px;
 padding: 8px 13px;
 font: inherit;
 font-size: 12px;
 font-weight: 650;
 color: var(--muted);
 background: transparent;
 cursor: pointer;
 transition: 160ms ease;
 }
 .day-button:hover:not(:disabled) { color: var(--text); }
 .day-button.active {
 color: #111827;
 background: var(--accent);
 box-shadow: 0 5px 16px color-mix(in srgb, var(--accent) 24%, transparent 76%);
 }
 .day-button:disabled { opacity: 0.34; cursor: not-allowed; }
 .stats {
 display: grid;
 grid-template-columns: repeat(3, minmax(0, 1fr));
 gap: 10px;
 margin-bottom: 18px;
 }
 .stat {
 position: relative;
 min-width: 0;
 padding: 14px 15px 13px;
 border: 1px solid var(--divider);
 border-radius: 14px;
 background: linear-gradient(145deg, var(--surface), color-mix(in srgb, var(--surface) 75%, transparent 25%));
 overflow: hidden;
 }
 .stat::before {
 content: "";
 position: absolute;
 inset: 0 auto 0 0;
 width: 3px;
 background: var(--actual);
 }
 .forecast-stat::before { background: var(--forecast); }
 .progress-stat::before { background: var(--accent); }
 .progress-stat.complete::before { background: #22c55e; }
 .stat-label { display: block; color: var(--muted); font-size: 11px; font-weight: 650; text-transform: uppercase; letter-spacing: 0.055em; }
 .stat strong { display: block; margin-top: 7px; font-size: clamp(18px, 3vw, 25px); line-height: 1; letter-spacing: -0.035em; white-space: nowrap; }
 .stat small { display: block; margin-top: 7px; overflow: hidden; color: var(--muted); font-size: 11px; text-overflow: ellipsis; white-space: nowrap; }
 .chart-section {
 padding: 14px 14px 7px;
 border: 1px solid var(--divider);
 border-radius: 16px;
 background: color-mix(in srgb, var(--card-background-color, #111827) 82%, transparent 18%);
 }
 .chart-heading { display: flex; min-height: 24px; align-items: center; justify-content: space-between; gap: 12px; }
 .legend { display: flex; flex-wrap: wrap; gap: 14px; color: var(--muted); font-size: 11px; }
 .legend span { display: inline-flex; align-items: center; gap: 6px; }
 .legend i { display: inline-block; }
 .legend-bar { width: 9px; height: 9px; border-radius: 3px; background: var(--actual); }
 .legend-line { width: 16px; height: 2px; border-radius: 2px; background: var(--forecast); box-shadow: 0 0 8px color-mix(in srgb, var(--forecast) 45%, transparent 55%); }
 .loading { color: var(--muted); font-size: 10px; }
 .chart-wrap { position: relative; height: var(--chart-height); margin-top: 3px; }
 .chart { width: 100%; height: 100%; overflow: visible; }
 .grid-line { stroke: var(--divider); stroke-width: 1; vector-effect: non-scaling-stroke; }
 .axis-label { fill: var(--muted); font: 25px sans-serif; }
 .y-label { font-size: 23px; }
 .actual-bar { fill: var(--actual); opacity: 0.88; vector-effect: non-scaling-stroke; }
 .forecast-line { fill: none; stroke: var(--forecast); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; filter: drop-shadow(0 0 5px color-mix(in srgb, var(--forecast) 40%, transparent 60%)); }
 .now-line { stroke: color-mix(in srgb, var(--text) 48%, transparent 52%); stroke-width: 1.3; stroke-dasharray: 4 5; vector-effect: non-scaling-stroke; }
 .now-label { fill: var(--text); font: 700 21px sans-serif; paint-order: stroke; stroke: var(--card-background-color, #111827); stroke-width: 4px; }
 .chart-hit { fill: transparent; cursor: crosshair; pointer-events: all; }
 .tooltip {
 position: absolute;
 z-index: 4;
 min-width: 172px;
 padding: 10px 11px;
 border: 1px solid var(--divider);
 border-radius: 10px;
 color: var(--text);
 background: color-mix(in srgb, var(--card-background-color, #111827) 94%, black 6%);
 box-shadow: 0 12px 35px rgba(0, 0, 0, 0.28);
 pointer-events: none;
 font-size: 11px;
 backdrop-filter: blur(10px);
 }
 .tooltip b { display: block; margin-bottom: 6px; }
 .tooltip span { display: flex; align-items: center; gap: 6px; margin-top: 4px; color: var(--muted); }
 .tooltip i { width: 7px; height: 7px; border-radius: 50%; background: var(--actual); }
 .tooltip .tip-forecast { background: var(--forecast); }
 .empty { position: absolute; inset: 0; display: grid; place-items: center; color: var(--muted); font-size: 12px; pointer-events: none; }
 .warning { margin: 2px 6px 7px; color: var(--warning-color, #f59e0b); font-size: 11px; }
 .live-details {
 display: flex;
 flex-wrap: wrap;
 gap: 9px 20px;
 padding: 14px 3px 0;
 color: var(--text);
 font-size: 11px;
 }
 .live-details span { display: inline-flex; gap: 7px; }
 .live-details b { color: var(--muted); font-weight: 550; }
 @media (max-width: 600px) {
 .card-shell { padding: 16px; }
 header { align-items: flex-start; }
 .sun-mark { display: none; }
 .day-button { padding: 7px 10px; }
 .stats { gap: 7px; }
 .stat { padding: 12px 10px 11px; }
 .stat-label { font-size: 9px; }
 .stat strong { font-size: 17px; }
 .stat small { display: none; }
 .chart-section { padding-inline: 8px; }
 .live-details { gap: 8px 14px; }
 }
 @media (max-width: 390px) {
 header { flex-direction: column; }
 .day-switch { width: 100%; }
 .day-button { flex: 1; }
 .stats { grid-template-columns: 1fr; }
 .stat small { display: block; }
 }
 </style>
 `;
 }
 }
 
 registerCard({
 type: "opwek-forecast-card",
 element: OpwekForecastCard,
 name: "Opwek & Voorspelling Card",
 description: "Huawei PV-opwek en Open-Meteo Solar Forecast in een moderne kaart.",
 preview: true,
 });
 
 console.info(
 `%c OPWEK FORECAST CARD v${OPWEK_FORECAST_CARD_VERSION} `,
 "color:#111827;background:#f2bd4f;font-weight:700;padding:3px 7px;border-radius:4px;",
 );
 Object.assign(__exports, { OPWEK_FORECAST_CARD_VERSION, OpwekForecastCard });
 return __exports;
  },
  "src/cards/zonneplan-price-card.js": (__require) => {
const __exports = {};
const { registerCard } = __require("src/components/card-registry.js");
const { DAY_EVENT, SYMBOLS } = __require("src/constants/zonneplan.js");
const { BASE_STYLE } = __require("src/styles/zonneplan-base-style.js");
const {
  currentPoint,
  dayKey,
  escapeHtml,
  formatDay,
  formatTime,
  localeFor,
  minuteOfDay,
  niceMaximum,
  normalizePriceConfig,
  priceCategory,
  pricePoints,
  tomorrowKey,
} = __require("src/utils/zonneplan.js");

function finiteNumberOrNull(value) {
  if (value === null || value === undefined || value === "" || typeof value === "boolean") {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function hexToRgb(color, fallback) {
  const raw = String(color ?? "").trim();
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(raw);
  if (!match) return fallback;
  const hex = match[1].length === 3
    ? match[1].split("").map((ch) => ch + ch).join("")
    : match[1];
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

class ZonneplanPriceCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._hass = null;
    this._config = null;
    this._selectedDay = "today";
    this._selectedQuarterKey = null;
    this._onlyLaterWindows = false;
    this._showBare = false;
    this._renderQueued = false;
    this._syncHandler = (event) => {
      if (!this._config || event.detail?.syncId !== this._config.syncId) return;
      if (event.detail.day === "today" || event.detail.day === "tomorrow") {
        this._selectedDay = event.detail.day;
        this._selectedQuarterKey = null;
        this.requestRender();
      }
    };
  }

  setConfig(config) {
    if (!config?.entity) throw new Error("Zonneplan price card: 'entity' is required.");
    const normalized = normalizePriceConfig(config);
    const rawGlow = finiteNumberOrNull(config.glow_intensity ?? normalized.glow_intensity);
    this._config = {
      ...normalized,
      glowIntensity: rawGlow == null ? 0.32 : clamp(rawGlow, 0, 1),
    };
    this._showBare = this._config.barePriceDefault;
    this._selectedQuarterKey = null;
    this._onlyLaterWindows = false;
    this.requestRender();
  }

  set hass(value) {
    const previous = this._hass;
    const entityId = this._config?.entity;
    const previousEntity = entityId ? previous?.states?.[entityId] : null;
    const nextEntity = entityId ? value?.states?.[entityId] : null;
    const localeChanged = Boolean(previous) && (
      previous.language !== value?.language ||
      previous.locale?.language !== value?.locale?.language ||
      previous.locale?.number_format !== value?.locale?.number_format ||
      previous.locale?.time_format !== value?.locale?.time_format
    );
    this._hass = value;
    // Home Assistant replaces `hass` very frequently, also when unrelated
    // entities change. Rebuilding the shadow DOM during a mouse click removes
    // the pressed target before `click` fires. Only repaint when this card's
    // entity or locale actually changed; local interactions request their own
    // render.
    if (!previous || previousEntity !== nextEntity || localeChanged) this.requestRender();
  }

  getCardSize() { return 7; }

  connectedCallback() {
    window.addEventListener(DAY_EVENT, this._syncHandler);
    this.requestRender();
  }

  disconnectedCallback() {
    window.removeEventListener(DAY_EVENT, this._syncHandler);
  }

  requestRender() {
    if (this._renderQueued) return;
    this._renderQueued = true;
    requestAnimationFrame(() => {
      this._renderQueued = false;
      this.render();
    });
  }

  selectDay(day, tomorrowAvailable) {
    if (day === "tomorrow" && !tomorrowAvailable) return;
    this._selectedDay = day;
    this._selectedQuarterKey = null;
    window.dispatchEvent(new CustomEvent(DAY_EVENT, {
      detail: { syncId: this._config.syncId, day }
    }));
    this.requestRender();
  }

  roundPrice(value, decimals) {
    const factor = 10 ** decimals;
    return Math.round(value * factor) / factor;
  }

  glowForCategory(category, c) {
    const base = c?.glowIntensity ?? 0.32;
    const fallbacks = {
      cheap: "34, 197, 94",
      normal: "56, 189, 248",
      high: "245, 158, 11",
      expensive: "239, 68, 68",
    };
    if (!category || !fallbacks[category]) {
      return { rgb: "100, 116, 139", alpha: +(base * 0.62).toFixed(3) };
    }
    const rgb = hexToRgb(c.colors?.[category], fallbacks[category]);
    return { rgb, alpha: +base.toFixed(3) };
  }

  render() {
    if (!this._config || !this._hass) return;
    const c = this._config;
    const entity = this._hass.states?.[c.entity];
    const all = pricePoints(entity, c);
    const now = new Date();
    const today = dayKey(now, c.timeZone);
    const tomorrow = tomorrowKey(now, c.timeZone);
    const todayPoints = all.filter((p) => dayKey(p.start, c.timeZone) === today);
    const tomorrowPoints = all.filter((p) => dayKey(p.start, c.timeZone) === tomorrow);
    const tomorrowAvailable = tomorrowPoints.length > 0;

    if (this._selectedDay === "tomorrow" && !tomorrowAvailable) {
      this._selectedDay = "today";
    }

    const selectedKey = this._selectedDay === "tomorrow" ? tomorrow : today;
    const points = this._selectedDay === "tomorrow" ? tomorrowPoints : todayPoints;
    const selectedQuarter = points.find((point) => this.quarterKey(point) === this._selectedQuarterKey) || null;
    const locale = localeFor(this._hass, c.locale);
    const dayDate = points[0]?.start || new Date(`${selectedKey}T12:00:00`);
    const current = currentPoint(all, now);
    const stateNumber = finiteNumberOrNull(entity?.state);
    const currentValue = stateNumber != null ? stateNumber : current?.price;
    const minimum = points.length ? points.reduce((a, b) => b.price < a.price ? b : a) : null;
    const maximum = points.length ? points.reduce((a, b) => b.price > a.price ? b : a) : null;
    const currentCategory = Number.isFinite(currentValue) ? priceCategory(currentValue, c.limits) : null;
    const glow = this.glowForCategory(currentCategory, c);
    const fmt = (value) => Number.isFinite(value) ? `${SYMBOLS.euro}${value.toFixed(c.decimals)}/kWh` : "--";
    const range = (p) => p ? `${formatTime(p.start, locale, c.timeZone)}${SYMBOLS.dash}${formatTime(p.end, locale, c.timeZone)}` : "--";
    const categoryLabel = currentCategory ? this.categoryLabel(currentCategory) : "Geen data";
    const dayTitle = formatDay(dayDate, locale, c.timeZone);
    const cheapestWindow = this.cheapestWindow(points, c.cheapBlockQuarters);

    this.shadowRoot.innerHTML = `
      <style>${BASE_STYLE}${this.priceStyle()}</style>
      <ha-card style="--glow-rgb:${glow.rgb};--glow-alpha:${glow.alpha}">
        <div class="shell">
          <div class="header">
            <div class="identity">
              <div class="icon price-icon" aria-hidden="true">${SYMBOLS.lightning}</div>
              <div class="titles">
                <div class="title">${escapeHtml(c.title)}</div>
                <div class="subtitle">${escapeHtml(c.subtitle)}</div>
              </div>
            </div>
            ${this.daySelector(tomorrowAvailable)}
          </div>

          <div class="stats">
            ${this.statCard("ACTUEEL", fmt(currentValue), current ? `${categoryLabel} ${SYMBOLS.bullet} ${range(current)}` : categoryLabel, "current")}
            ${this.statCard("LAAGSTE", fmt(minimum?.price), range(minimum), "")}
            ${this.statCard("HOOGSTE", fmt(maximum?.price), range(maximum), "")}
          </div>

          <div class="chart-top">
            <div>
              <div class="chart-heading">${escapeHtml(dayTitle)}</div>
              ${c.showLegend ? this.legend(c) : ""}
            </div>
            ${c.showBarePrice ? this.bareToggle() : ""}
          </div>

          ${points.length ? this.priceChart(points, selectedKey, now, c, selectedQuarter) : this.emptyState(this._selectedDay)}

          ${selectedQuarter ? this.selectedQuarterPanel(selectedQuarter, points, c, locale) : ""}

          ${minimum ? `
            <div class="cheapest">
              <div class="cheapest-icon" aria-hidden="true">${SYMBOLS.down}</div>
              <div class="cheapest-copy">
                <span>${cheapestWindow ? `GOEDKOOPSTE ${escapeHtml(this.windowLabel(cheapestWindow.length, c.intervalMinutes))}` : "GOEDKOOPSTE KWARTIER"}</span>
                <strong>${escapeHtml(cheapestWindow ? `${formatTime(cheapestWindow.start, locale, c.timeZone)}${SYMBOLS.dash}${formatTime(cheapestWindow.end, locale, c.timeZone)}` : range(minimum))}</strong>
              </div>
              <div class="cheapest-price">${escapeHtml(fmt(cheapestWindow?.average ?? minimum.price))}</div>
            </div>` : ""}
        </div>
      </ha-card>
    `;

    this.bindPriceEvents(tomorrowAvailable);
  }

  categoryLabel(category) {
    return ({ cheap: "Goedkoop", normal: "Normaal", high: "Hoog", expensive: "Duur" })[category] || category;
  }

  daySelector(tomorrowAvailable) {
    const disabled = !tomorrowAvailable;
    const explanation = disabled ? "Morgenprijzen zijn nog niet beschikbaar" : "Toon morgen";
    return `
      <div class="day-selector ${tomorrowAvailable ? "tomorrow-available" : "tomorrow-unavailable"}" role="group" aria-label="Selecteer dag">
        <button class="day-button ${this._selectedDay === "today" ? "selected" : ""}" data-day="today" type="button">Vandaag</button>
        <button class="day-button ${this._selectedDay === "tomorrow" ? "selected" : ""} ${disabled ? "unavailable" : ""}"
          data-day="tomorrow" type="button" ${disabled ? "disabled aria-disabled=\"true\"" : ""}
          title="${escapeHtml(explanation)}">Morgen</button>
      </div>`;
  }

  statCard(label, value, detail, extraClass) {
    return `
      <div class="stat ${extraClass}">
        <span>${escapeHtml(label)}</span>
        <strong title="${escapeHtml(value)}">${escapeHtml(value)}</strong>
        <small title="${escapeHtml(detail)}">${escapeHtml(detail)}</small>
      </div>`;
  }

  legend(c) {
    const entries = [
      [c.colors.cheap, "Goedkoop"],
      [c.colors.normal, "Normaal"],
      [c.colors.high, "Hoog"],
      [c.colors.expensive, "Duur"]
    ];
    return `<div class="legend">${entries.map(([color, label]) => `
      <span><i style="background:${escapeHtml(color)}"></i>${label}</span>`).join("")}</div>`;
  }

  bareToggle() {
    return `
      <label class="bare-toggle">
        <span>Kale prijs</span>
        <input type="checkbox" ${this._showBare ? "checked" : ""} aria-label="Toon kale prijs">
        <i aria-hidden="true"></i>
      </label>`;
  }

  emptyState(day) {
    const isTomorrow = day === "tomorrow";
    return `<div class="empty"><div><strong>${isTomorrow ? "Morgenprijzen nog niet bekend" : "Geen prijsgegevens"}</strong>${isTomorrow ? "Zodra Zonneplan de prijzen publiceert, wordt Morgen automatisch actief." : "Controleer de sensor en het forecast-attribuut."}</div></div>`;
  }

  priceChart(points, selectedKey, now, c, selectedQuarter) {
    const width = 720;
    const height = c.chartHeight;
    const pad = { left: 48, right: 8, top: 18, bottom: 32 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const values = points.flatMap((p) => [p.price, this._showBare && Number.isFinite(p.bare) ? p.bare : p.price]);
    const rawMin = Math.min(0, ...values);
    const rawMax = Math.max(...values, 0.01);
    const yMax = niceMaximum(rawMax * 1.04);
    const yMin = rawMin < 0 ? -niceMaximum(Math.abs(rawMin) * 1.08) : 0;
    const ySpan = yMax - yMin || 1;
    const x = (date) => pad.left + (minuteOfDay(date, c.timeZone) / 1440) * plotW;
    const y = (value) => pad.top + (1 - (value - yMin) / ySpan) * plotH;
    const intervalSlotWidth = (c.intervalMinutes / 1440) * plotW;
    const intervalWidth = Math.max(1.5, intervalSlotWidth * 0.80);
    const hitWidth = Math.max(4, intervalSlotWidth);
    const baseline = y(Math.max(0, yMin));
    const target = selectedQuarter ? this.roundPrice(selectedQuarter.price, c.decimals) : null;

    const grid = Array.from({ length: 5 }, (_, index) => {
      const value = yMin + ((4 - index) / 4) * ySpan;
      const yy = pad.top + (index / 4) * plotH;
      return `<line class="grid-line" x1="${pad.left}" y1="${yy}" x2="${width - pad.right}" y2="${yy}" />
        <text class="axis-label" x="${pad.left - 10}" y="${yy + 4}" text-anchor="end">${value.toFixed(2)}</text>`;
    }).join("");

    const bars = points.map((point) => {
      const category = priceCategory(point.price, c.limits);
      const color = c.colors[category];
      const xx = x(point.start) + 1;
      const yy = point.price >= 0 ? y(point.price) : baseline;
      const hh = Math.max(1, Math.abs(y(point.price) - baseline));
      const tip = `${formatTime(point.start, localeFor(this._hass, c.locale), c.timeZone)}: ${SYMBOLS.euro}${point.price.toFixed(c.decimals)}/kWh`;
      const key = this.quarterKey(point);
      const pointPrice = this.roundPrice(point.price, c.decimals);
      const isSelected = Boolean(selectedQuarter && key === this.quarterKey(selectedQuarter));
      const isEligible = Boolean(selectedQuarter && !isSelected && pointPrice <= target);
      const isDimmed = Boolean(selectedQuarter && !isSelected && pointPrice > target);
      const classes = ["price-bar", isSelected ? "selected" : "", isEligible ? "eligible" : "", isDimmed ? "dimmed" : ""].filter(Boolean).join(" ");
      const hitX = x(point.start);
      return `<g class="quarter-column">
        <rect class="${classes}" aria-hidden="true" x="${xx.toFixed(2)}" y="${yy.toFixed(2)}" width="${intervalWidth.toFixed(2)}" height="${hh.toFixed(2)}" rx="1.5" fill="${escapeHtml(color)}"></rect>
        <rect class="quarter-hit" data-quarter-key="${escapeHtml(key)}" role="button" tabindex="0" aria-label="${escapeHtml(tip)}" x="${hitX.toFixed(2)}" y="${pad.top}" width="${hitWidth.toFixed(2)}" height="${plotH}"><title>${escapeHtml(tip)}</title></rect>
      </g>`;
    }).join("");

    const barePoints = points.filter((p) => Number.isFinite(p.bare));
    const barePath = this._showBare && barePoints.length > 1
      ? `<path class="bare-line" stroke="${escapeHtml(c.colors.bare)}" d="${barePoints.map((p, i) => `${i ? "L" : "M"}${x(p.start).toFixed(2)},${y(p.bare).toFixed(2)}`).join(" ")}" />`
      : "";

    const nowIsSelected = dayKey(now, c.timeZone) === selectedKey;
    const nowX = x(now);
    const nowLine = nowIsSelected
      ? `<line class="now-line" x1="${nowX}" y1="${pad.top}" x2="${nowX}" y2="${pad.top + plotH}" /><text class="now-label" x="${nowX + 5}" y="${pad.top + 10}">NU</text>`
      : "";

    const xTicks = [0, 6, 12, 18, 24].map((hour, index) => {
      const xx = pad.left + (hour / 24) * plotW;
      const anchor = index === 0 ? "start" : index === 4 ? "end" : "middle";
      return `<text class="axis-label" x="${xx}" y="${height - 8}" text-anchor="${anchor}">${String(hour).padStart(2, "0")}:00</text>`;
    }).join("");

    return `<div class="chart-wrap"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Kwartierprijzen voor ${escapeHtml(selectedKey)}">${grid}${bars}${barePath}${nowLine}${xTicks}</svg></div>`;
  }

  bindPriceEvents(tomorrowAvailable) {
    this.shadowRoot.querySelectorAll("[data-day]").forEach((button) => {
      button.addEventListener("click", () => this.selectDay(button.dataset.day, tomorrowAvailable));
    });
    const toggle = this.shadowRoot.querySelector(".bare-toggle input");
    toggle?.addEventListener("change", () => {
      this._showBare = toggle.checked;
      this.requestRender();
    });
    const clear = this.shadowRoot.querySelector(".quarter-clear");
    this.bindImmediateAction(clear, () => {
      this._selectedQuarterKey = null;
      this._onlyLaterWindows = false;
      this.requestRender();
    });
    this.shadowRoot.querySelector(".quarter-later-toggle")?.addEventListener("click", () => {
      this._onlyLaterWindows = !this._onlyLaterWindows;
      this.requestRender();
    });
    this.shadowRoot.querySelectorAll("[data-quarter-key]").forEach((bar) => {
      const select = () => {
        const nextKey = this._selectedQuarterKey === bar.dataset.quarterKey ? null : bar.dataset.quarterKey;
        this._selectedQuarterKey = nextKey;
        if (!nextKey) this._onlyLaterWindows = false;
        this.requestRender();
      };
      this.bindImmediateAction(bar, select);
      bar.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          select();
        }
      });
    });
  }

  bindImmediateAction(element, action) {
    if (!element) return;
    element.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      action();
    });
    // Keyboard and assistive-technology activation produces a click with
    // detail 0. Pointer-generated clicks are intentionally ignored because
    // the action already ran on pointerdown.
    element.addEventListener("click", (event) => {
      if (event.detail === 0) action();
    });
  }

  quarterKey(point) {
    return point?.start instanceof Date ? point.start.toISOString() : "";
  }

  cheapestWindow(points, requestedSize) {
    const size = Math.max(1, Math.min(points.length, Math.trunc(Number(requestedSize) || 4)));
    if (!points.length || points.length < size) return null;
    let best = null;
    for (let index = 0; index <= points.length - size; index += 1) {
      const windowPoints = points.slice(index, index + size);
      const contiguous = windowPoints.every((point, offset) => offset === 0 ||
        point.start.getTime() === windowPoints[offset - 1].end.getTime());
      if (!contiguous) continue;
      const average = windowPoints.reduce((sum, point) => sum + point.price, 0) / size;
      if (!best || average < best.average) {
        best = { start: windowPoints[0].start, end: windowPoints.at(-1).end, average, length: size };
      }
    }
    return best;
  }

  windowLabel(quarters, intervalMinutes) {
    const minutes = quarters * intervalMinutes;
    if (minutes % 60 === 0) return `${minutes / 60} UUR`;
    return `${minutes} MINUTEN`;
  }

  matchingWindows(points, selectedQuarter, c, locale, onlyLater = false) {
    const target = this.roundPrice(selectedQuarter.price, c.decimals);
    const selectedKey = this.quarterKey(selectedQuarter);
    const scopedPoints = onlyLater
      ? points.filter((p) => p.start.getTime() > selectedQuarter.start.getTime())
      : points;
    const matching = scopedPoints.filter((p) => this.roundPrice(p.price, c.decimals) <= target);
    if (!matching.length) return { cheaperCount: 0, equalCount: 0, rangesText: "" };

    const equalCount = matching.filter((p) => this.roundPrice(p.price, c.decimals) === target && this.quarterKey(p) !== selectedKey).length;
    const cheaperCount = matching.filter((p) => this.roundPrice(p.price, c.decimals) < target).length;

    const sorted = [...matching].sort((a, b) => a.start - b.start);
    const blocks = [];
    for (const pt of sorted) {
      const prev = blocks.at(-1);
      if (prev && prev.end.getTime() === pt.start.getTime()) {
        prev.end = pt.end;
      } else {
        blocks.push({ start: pt.start, end: pt.end });
      }
    }

    const rangesText = blocks
      .slice(0, 6)
      .map((b) => `${formatTime(b.start, locale, c.timeZone)}${SYMBOLS.dash}${formatTime(b.end, locale, c.timeZone)}`)
      .join(", ") + (blocks.length > 6 ? ` (+${blocks.length - 6})` : "");

    return { cheaperCount, equalCount, rangesText };
  }

  selectedQuarterPanel(point, points, c, locale) {
    const info = this.matchingWindows(points, point, c, locale, this._onlyLaterWindows);
    const fmt = (value) => Number.isFinite(value) ? `${SYMBOLS.euro}${value.toFixed(c.decimals)}/kWh` : "--";
    const period = `${formatTime(point.start, locale, c.timeZone)}${SYMBOLS.dash}${formatTime(point.end, locale, c.timeZone)}`;

    let summary = this._onlyLaterWindows
      ? "Geen latere goedkopere of even dure kwartieren"
      : "Geen goedkopere of even dure kwartieren";
    if (info.cheaperCount > 0 || info.equalCount > 0) {
      const parts = [];
      if (info.cheaperCount > 0) parts.push(`${info.cheaperCount} goedkoper`);
      if (info.equalCount > 0) parts.push(`${info.equalCount} even duur`);
      summary = `${parts.join(" · ")} (≤ ${fmt(point.price)})`;
    }

    return `
      <div class="quarter-detail" aria-live="polite">
        <div>
          <span>GESELECTEERD KWARTIER</span>
          <strong>${escapeHtml(period)}</strong>
          <small>${escapeHtml(summary)}</small>
          ${info.rangesText ? `<small class="quarter-windows">Momenten ≤ prijs: ${escapeHtml(info.rangesText)}</small>` : ""}
          <button class="quarter-later-toggle" type="button">${this._onlyLaterWindows ? "Toon hele dag" : "Alleen later vandaag"}</button>
        </div>
        <div class="quarter-prices">
          <b>${escapeHtml(fmt(point.price))}</b>
          ${Number.isFinite(point.bare) ? `<small>Kaal: ${escapeHtml(fmt(point.bare))}</small>` : ""}
        </div>
        <button class="quarter-clear" type="button" aria-label="Wis geselecteerd kwartier">&times;</button>
      </div>`;
  }

  priceStyle() {
    return `
      .day-selector { --day-toggle-accent: #f2bd4f; }
      .day-selector.tomorrow-available .day-button.selected { color: #111827; background: var(--day-toggle-accent); box-shadow: 0 5px 16px color-mix(in srgb, var(--day-toggle-accent) 24%, transparent); }
      .day-selector.tomorrow-unavailable .day-button.selected { color: var(--primary-text-color, #f8fafc); background: color-mix(in srgb, #94a3b8 28%, transparent); box-shadow: none; }
      .day-selector .day-button.unavailable { opacity: .38; cursor: not-allowed; }
      ha-card { position: relative; isolation: isolate; overflow: hidden; }
      ha-card::before { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 0; background: radial-gradient(320px circle at 32px 32px, rgba(var(--glow-rgb, 56, 189, 248), var(--glow-alpha, 0.32)) 0%, rgba(var(--glow-rgb, 56, 189, 248), calc(var(--glow-alpha, 0.32) * 0.35)) 38%, transparent 72%); }
      .shell { position: relative; z-index: 1; }
      .price-icon { color: rgb(var(--glow-rgb, 56, 189, 248)); background: rgba(var(--glow-rgb, 56, 189, 248), .16); border: 1px solid rgba(var(--glow-rgb, 56, 189, 248), .32); }
      .stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 22px; }
      .stat { container-type: inline-size; min-width: 0; overflow: hidden; min-height: 113px; padding: 14px 12px; border: 1px solid var(--zp-border); border-radius: 16px; background: var(--zp-panel); }
      .stat.current { border-color: rgba(var(--glow-rgb, 236, 72, 153), .42); background: rgba(var(--glow-rgb, 236, 72, 153), .12); }
      .stat > span { display: block; color: var(--zp-muted); font-size: 11px; font-weight: 800; letter-spacing: .02em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .stat strong { display: block; margin: 13px 0 10px; font-size: clamp(13px, 14.5cqi, 22px); line-height: 1.05; letter-spacing: -.02em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .stat small { display: block; min-height: 15px; color: var(--zp-muted); font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .chart-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin-top: 14px; }
      .legend { display: flex; flex-wrap: wrap; gap: 7px 15px; min-height: 18px; color: var(--zp-muted); font-size: 11px; }
      .legend span { display: inline-flex; align-items: center; gap: 6px; }
      .legend i { width: 9px; height: 9px; border-radius: 3px; }
      .bare-toggle { display: inline-flex; align-items: center; gap: 8px; padding-bottom: 2px; color: var(--zp-muted); font-size: 11px; font-weight: 700; white-space: nowrap; cursor: pointer; }
      .bare-toggle input { position: absolute; opacity: 0; pointer-events: none; }
      .bare-toggle i { position: relative; width: 34px; height: 20px; border: 1px solid var(--zp-border); border-radius: 999px; background: rgba(148, 163, 184, .24); transition: .18s ease; }
      .bare-toggle i::after { content: ""; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: #9ca3af; transition: .18s ease; }
      .bare-toggle input:checked + i { background: color-mix(in srgb, var(--primary-color, #38bdf8) 40%, transparent); }
      .bare-toggle input:checked + i::after { left: 16px; background: var(--primary-color, #38bdf8); }
      .bare-toggle input:focus-visible + i { outline: 2px solid var(--primary-color, #38bdf8); outline-offset: 2px; }
      .chart-wrap svg { display: block; width: 100%; height: auto; }
      .price-bar { pointer-events: none; opacity: .88; transition: opacity .15s ease, filter .15s ease, stroke-width .15s ease; }
      .quarter-hit { fill: transparent; cursor: pointer; pointer-events: all; outline: none; touch-action: manipulation; }
      .quarter-column:hover .price-bar, .quarter-column:focus-within .price-bar { opacity: 1; filter: brightness(1.18); }
      .price-bar.eligible { opacity: 1; filter: saturate(1.15) brightness(1.06); }
      .price-bar.dimmed { opacity: .22; filter: grayscale(.85) saturate(.35); }
      .price-bar.selected { opacity: 1; stroke: var(--primary-text-color, #fff); stroke-width: 1.5; paint-order: stroke; filter: brightness(1.22); }
      .quarter-detail { position: relative; display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 16px; margin-top: 14px; padding: 14px 15px; border: 1px solid color-mix(in srgb, var(--primary-color, #38bdf8) 58%, transparent); border-radius: 16px; background: color-mix(in srgb, var(--primary-color, #38bdf8) 10%, var(--zp-panel)); }
      .quarter-detail span { display: block; color: var(--zp-muted); font-size: 10px; font-weight: 800; letter-spacing: .04em; }
      .quarter-detail strong { display: block; margin-top: 4px; font-size: 14px; }
      .quarter-detail small { display: block; margin-top: 4px; color: var(--zp-muted); font-size: 11px; }
      .quarter-windows { margin-top: 6px; color: var(--primary-text-color, #e5e7eb); opacity: .9; }
      .quarter-later-toggle { margin-top: 8px; padding: 4px 10px; border: 1px solid var(--zp-border); border-radius: 999px; background: transparent; color: var(--primary-text-color, #e5e7eb); font-size: 11px; font-weight: 600; cursor: pointer; }
      .quarter-later-toggle:hover, .quarter-later-toggle:focus-visible { border-color: var(--primary-color, #38bdf8); outline: none; }
      .quarter-prices { text-align: right; white-space: nowrap; }
      .quarter-prices b { font-size: 17px; }
      .quarter-clear { width: 36px; height: 36px; border: 1px solid var(--zp-border); border-radius: 10px; color: var(--zp-muted); background: transparent; cursor: pointer; font-size: 22px; line-height: 1; touch-action: manipulation; }
      .quarter-clear:hover, .quarter-clear:focus-visible { color: var(--primary-text-color, #fff); border-color: var(--primary-color, #38bdf8); outline: none; }
      .cheapest { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 13px; margin-top: 15px; padding: 14px 15px; border: 1px solid rgba(34, 197, 94, .48); border-radius: 16px; background: rgba(6, 78, 59, .18); }
      .cheapest-icon { width: 35px; height: 35px; border-radius: 12px; display: grid; place-items: center; color: #4ade80; background: rgba(34, 197, 94, .18); font-size: 20px; font-weight: 800; }
      .cheapest-copy { min-width: 0; }
      .cheapest-copy span { display: block; color: var(--zp-muted); font-size: 10px; font-weight: 800; letter-spacing: .04em; }
      .cheapest-copy strong { display: block; margin-top: 4px; font-size: 13px; }
      .cheapest-price { font-size: 16px; font-weight: 800; white-space: nowrap; }
      @media (max-width: 520px) {
        .stats { gap: 7px; }
        .stat { min-height: 104px; padding: 12px 9px; }
        .stat strong { font-size: clamp(12px, 14cqi, 18px); }
        .stat small { font-size: 10px; }
        .chart-top { flex-direction: column; align-items: stretch; gap: 10px; margin-top: 16px; }
        .bare-toggle { align-self: flex-end; padding: 2px 0 6px; }
        .cheapest { grid-template-columns: auto 1fr; }
        .cheapest-price { grid-column: 2; }
        .quarter-detail { grid-template-columns: 1fr auto; }
        .quarter-clear { position: absolute; top: 8px; right: 8px; }
        .quarter-prices { padding-right: 32px; }
      }
    `;
  }
}

registerCard({
  type: "zonneplan-price-card",
  element: ZonneplanPriceCard,
  name: "Zonneplan Stroomprijzen",
  description: "Kwartierprijzen van Zonneplan met Vandaag/Morgen-selectie.",
});
Object.assign(__exports, { ZonneplanPriceCard });
return __exports;
  },
  "src/cards/zonneplan-sustainability-card.js": (__require) => {
const __exports = {};
const { registerCard } = __require("src/components/card-registry.js");
const { DAY_EVENT } = __require("src/constants/zonneplan.js");
const { BASE_STYLE } = __require("src/styles/zonneplan-base-style.js");
const {
  dayKey,
  escapeHtml,
  forecastHasDay,
  formatDay,
  localeFor,
  minuteOfDay,
  normalizeSustainabilityConfig,
  sustainabilityPoints,
  tomorrowKey,
} = __require("src/utils/zonneplan.js");

function finiteNumberOrNull(value) {
  if (value === null || value === undefined || value === "" || typeof value === "boolean") {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

class ZonneplanSustainabilityCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._hass = null;
    this._config = null;
    this._selectedDay = "today";
    this._renderQueued = false;
    this._syncHandler = (event) => {
      if (!this._config || event.detail?.syncId !== this._config.syncId) return;
      this._selectedDay = event.detail.day === "tomorrow" ? "tomorrow" : "today";
      this.requestRender();
    };
  }

  setConfig(config) {
    if (!config?.entity) throw new Error("Zonneplan sustainability card: 'entity' is required.");
    const normalized = normalizeSustainabilityConfig(config);
    const rawGlow = finiteNumberOrNull(config.glow_intensity ?? normalized.glow_intensity);
    this._config = {
      ...normalized,
      glowIntensity: rawGlow == null ? 0.32 : clamp(rawGlow, 0, 1),
    };
    this.requestRender();
  }

  set hass(value) {
    this._hass = value;
    this.requestRender();
  }

  getCardSize() { return 4; }

  connectedCallback() {
    window.addEventListener(DAY_EVENT, this._syncHandler);
    this.requestRender();
  }

  disconnectedCallback() {
    window.removeEventListener(DAY_EVENT, this._syncHandler);
  }

  requestRender() {
    if (this._renderQueued) return;
    this._renderQueued = true;
    requestAnimationFrame(() => {
      this._renderQueued = false;
      this.render();
    });
  }

  selectDay(day, tomorrowAvailable) {
    if (day === "tomorrow" && !tomorrowAvailable) return;
    this._selectedDay = day;
    window.dispatchEvent(new CustomEvent(DAY_EVENT, {
      detail: { syncId: this._config.syncId, day }
    }));
    this.requestRender();
  }

  glowForScore(score) {
    const base = this._config?.glowIntensity ?? 0.32;
    if (!Number.isFinite(score)) return { rgb: "100, 116, 139", alpha: +(base * 0.62).toFixed(3) };
    if (score >= 70) return { rgb: "34, 211, 238", alpha: +base.toFixed(3) };
    if (score >= 40) return { rgb: "56, 189, 248", alpha: +(base * 0.88).toFixed(3) };
    return { rgb: "148, 163, 184", alpha: +(base * 0.68).toFixed(3) };
  }

  render() {
    if (!this._config || !this._hass) return;
    const c = this._config;
    const entity = this._hass.states?.[c.entity];
    const all = sustainabilityPoints(entity, c);
    const now = new Date();
    const today = dayKey(now, c.timeZone);
    const tomorrow = tomorrowKey(now, c.timeZone);
    const todayPoints = all.filter((p) => dayKey(p.start, c.timeZone) === today);
    const tomorrowPoints = all.filter((p) => dayKey(p.start, c.timeZone) === tomorrow);
    const tomorrowAvailable = forecastHasDay(
      entity,
      c.forecastAttribute,
      c.startPath,
      tomorrow,
      c.timeZone
    );
    if (this._selectedDay === "tomorrow" && !tomorrowAvailable) this._selectedDay = "today";
    const selectedKey = this._selectedDay === "tomorrow" ? tomorrow : today;
    const points = this._selectedDay === "tomorrow" ? tomorrowPoints : todayPoints;
    const locale = localeFor(this._hass, c.locale);
    const dayDate = points[0]?.start || new Date(`${selectedKey}T12:00:00`);
    const average = points.length ? points.reduce((sum, p) => sum + p.score, 0) / points.length : null;
    const peak = points.length ? Math.max(...points.map((p) => p.score)) : null;

    const nowMs = now.getTime();
    const activePoint = this._selectedDay === "today"
      ? points.find((p, idx) => {
          const start = p.start.getTime();
          const end = points[idx + 1]?.start?.getTime() ?? (start + 900000);
          return nowMs >= start && nowMs < end;
        })
      : null;
    const glow = this.glowForScore(activePoint?.score ?? average);

    this.shadowRoot.innerHTML = `
      <style>${BASE_STYLE}${this.sustainabilityStyle()}</style>
      <ha-card style="--glow-rgb:${glow.rgb};--glow-alpha:${glow.alpha}">
        <div class="shell">
          <div class="header">
            <div class="identity">
              <div class="icon sustainability-icon" aria-hidden="true">%</div>
              <div class="titles">
                <div class="title">${escapeHtml(c.title)}</div>
                <div class="subtitle">${escapeHtml(c.subtitle)}</div>
              </div>
            </div>
            ${c.showDaySelector ? this.daySelector(tomorrowAvailable) : `<div class="summary"><strong>${average == null ? "--" : `${average.toFixed(0)}%`}</strong><span>gemiddeld</span></div>`}
          </div>
          <div class="sustainability-meta">
            <div class="chart-heading">${escapeHtml(formatDay(dayDate, locale, c.timeZone))}</div>
            <span>Piek: ${peak == null ? "--" : `${peak.toFixed(0)}%`}</span>
          </div>
          ${points.length ? this.sustainabilityChart(points, c) : `<div class="empty"><div><strong>Geen duurzaamheidsgegevens</strong>De score verschijnt zodra Zonneplan data publiceert.</div></div>`}
        </div>
      </ha-card>`;

    this.shadowRoot.querySelectorAll("[data-day]").forEach((button) => {
      button.addEventListener("click", () => this.selectDay(button.dataset.day, tomorrowAvailable));
    });
  }

  daySelector(tomorrowAvailable) {
    const disabled = !tomorrowAvailable;
    return `
      <div class="day-selector" role="group" aria-label="Selecteer dag">
        <button class="day-button ${this._selectedDay === "today" ? "selected" : ""}" data-day="today" type="button">Vandaag</button>
        <button class="day-button ${this._selectedDay === "tomorrow" ? "selected" : ""} ${disabled ? "unavailable" : ""}" data-day="tomorrow" type="button" ${disabled ? "disabled aria-disabled=\"true\"" : ""} title="${disabled ? "Morgendata is nog niet beschikbaar" : "Toon morgen"}">Morgen</button>
      </div>`;
  }

  sustainabilityChart(points, c) {
    const width = 720;
    const height = c.chartHeight;
    const pad = { left: 43, right: 8, top: 12, bottom: 30 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const x = (date) => pad.left + (minuteOfDay(date, c.timeZone) / 1440) * plotW;
    const y = (value) => pad.top + (1 - value / 100) * plotH;
    const line = points.map((p, i) => `${i ? "L" : "M"}${x(p.start).toFixed(2)},${y(p.score).toFixed(2)}`).join(" ");
    const firstX = x(points[0].start).toFixed(2);
    const lastX = x(points.at(-1).start).toFixed(2);
    const baseY = (pad.top + plotH).toFixed(2);
    const area = `${line} L${lastX},${baseY} L${firstX},${baseY} Z`;
    const grid = [100, 75, 50, 25, 0].map((value) => {
      const yy = y(value);
      return `<line class="grid-line" x1="${pad.left}" y1="${yy}" x2="${width - pad.right}" y2="${yy}"/><text class="axis-label" x="${pad.left - 8}" y="${yy + 4}" text-anchor="end">${value}%</text>`;
    }).join("");
    const ticks = [0, 6, 12, 18, 24].map((hour, index) => {
      const xx = pad.left + hour / 24 * plotW;
      const anchor = index === 0 ? "start" : index === 4 ? "end" : "middle";
      return `<text class="axis-label" x="${xx}" y="${height - 7}" text-anchor="${anchor}">${String(hour).padStart(2, "0")}:00</text>`;
    }).join("");
    return `<div class="chart-wrap"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Duurzaamheid per kwartier">${grid}<path d="${area}" fill="${escapeHtml(c.color)}" fill-opacity="${c.fillOpacity}"/><path d="${line}" fill="none" stroke="${escapeHtml(c.color)}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>${ticks}</svg></div>`;
  }

  sustainabilityStyle() {
    return `
      ha-card { position: relative; isolation: isolate; overflow: hidden; }
      ha-card::before { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 0; background: radial-gradient(320px circle at 32px 32px, rgba(var(--glow-rgb, 34, 211, 238), var(--glow-alpha, 0.32)) 0%, rgba(var(--glow-rgb, 34, 211, 238), calc(var(--glow-alpha, 0.32) * 0.35)) 38%, transparent 72%); }
      .shell { position: relative; z-index: 1; }
      .sustainability-icon { color: rgb(var(--glow-rgb, 103, 232, 249)); background: rgba(var(--glow-rgb, 34, 211, 238), .16); border: 1px solid rgba(var(--glow-rgb, 34, 211, 238), .32); font-size: 17px; font-weight: 850; }
      .summary { text-align: right; }
      .summary strong { display: block; font-size: 22px; line-height: 1; }
      .summary span { display: block; margin-top: 5px; color: var(--zp-muted); font-size: 11px; }
      .sustainability-meta { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; }
      .sustainability-meta > span { padding-bottom: 7px; color: var(--zp-muted); font-size: 11px; }
    `;
  }
}

registerCard({
  type: "zonneplan-sustainability-card",
  element: ZonneplanSustainabilityCard,
  name: "Zonneplan Duurzaamheid",
  description: "Duurzaamheidsscore van de Zonneplan-forecast.",
});
Object.assign(__exports, { ZonneplanSustainabilityCard });
return __exports;
  },
  "src/cards/victron-efficiency-card.js": (__require) => {
const __exports = {};
const { registerCard } = __require("src/components/card-registry.js");
const { VERSION: VICTRON_EFFICIENCY_CARD_VERSION } = __require("src/version.js");

function finite(value) {
  if (value === null || value === undefined || value === "" || typeof value === "boolean") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function hexToRgb(color, fallback) {
  const raw = String(color ?? "").trim();
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(raw);
  if (!match) return fallback;
  const hex = match[1].length === 3
    ? match[1].split("").map((ch) => ch + ch).join("")
    : match[1];
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

function formatPower(value) {
  if (!Number.isFinite(value)) return "--";
  if (Math.abs(value) >= 1000) return `${(value / 1000).toFixed(2)} kW`;
  return `${Math.round(value)} W`;
}

function formatEnergy(value) {
  return Number.isFinite(value) ? `${value.toFixed(value >= 10 ? 1 : 2)} kWh` : "--";
}

function parseTimestamp(raw) {
  if (raw == null || raw === "") return NaN;
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? (raw < 1e12 ? raw * 1000 : raw) : NaN;
  }
  const trimmed = String(raw).trim();
  if (!trimmed) return NaN;
  const asNum = Number(trimmed);
  if (Number.isFinite(asNum)) {
    return asNum < 1e12 ? asNum * 1000 : asNum;
  }
  return Date.parse(trimmed);
}

function parseHistory(groups, fallbackEntityIds = []) {
  const result = new Map();
  const list = Array.isArray(groups) ? groups : [];
  list.forEach((group, groupIndex) => {
    if (!Array.isArray(group)) return;
    const groupEntityId = group[0]?.entity_id || fallbackEntityIds[groupIndex] || null;
    for (const row of group) {
      const id = row?.entity_id || groupEntityId;
      const rawTime = row?.last_changed ?? row?.last_updated ?? row?.lc ?? row?.lu;
      const rawState = row?.state !== undefined ? row?.state : row?.s;
      const time = parseTimestamp(rawTime);
      const value = finite(rawState);
      if (!id || !Number.isFinite(time) || value == null) continue;
      if (!result.has(id)) result.set(id, []);
      result.get(id).push({ time, value });
    }
  });
  for (const samples of result.values()) {
    samples.sort((left, right) => left.time - right.time);
  }
  return result;
}

function timeWeightedAverage(samples, start, end) {
  if (!samples?.length || !(end > start)) return null;
  let index = -1;
  while (index + 1 < samples.length && samples[index + 1].time <= start) index += 1;
  let current = index >= 0 ? samples[index].value : null;
  let cursor = start;
  let total = 0;
  let duration = 0;
  while (cursor < end) {
    const next = samples[index + 1];
    const boundary = next ? Math.min(end, Math.max(cursor, next.time)) : end;
    if (current != null && boundary > cursor) {
      total += current * (boundary - cursor);
      duration += boundary - cursor;
    }
    cursor = boundary;
    if (next && next.time <= end) {
      index += 1;
      current = samples[index].value;
    } else if (cursor < end) {
      cursor = end;
    }
  }
  return duration ? total / duration : null;
}

function aggregateHistory(efficiencySamples, powerSamples, start, end, minutes, threshold) {
  const bucketMs = Math.max(1, minutes) * 60000;
  const first = Math.floor(start / bucketMs) * bucketMs;
  const buckets = [];
  for (let bucketStart = first; bucketStart < end; bucketStart += bucketMs) {
    const bucketEnd = Math.min(end, bucketStart + bucketMs);
    if (bucketEnd <= start) continue;
    const from = Math.max(start, bucketStart);
    const efficiencyRaw = timeWeightedAverage(efficiencySamples, from, bucketEnd);
    const power = timeWeightedAverage(powerSamples, from, bucketEnd);
    const active = Number.isFinite(power) && Math.abs(power) >= threshold;
    const efficiency = Number.isFinite(efficiencyRaw) ? (active ? clamp(efficiencyRaw, 0, 100) : 0) : null;
    buckets.push({ start: from, end: bucketEnd, efficiency, power, active });
  }
  return buckets;
}

class VictronEfficiencyCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = null;
    this._hass = null;
    this._buckets = [];
    this._loading = false;
    this._error = "";
    this._timer = null;
    this._refreshPromise = null;
    this._selectedIndex = null;
  }

  static getStubConfig() {
    return {
      title: "Victron MultiPlus-II Efficiëntie",
      subtitle: "Omvormer & accu · 5-minutenwaarden",
      efficiency_entity: "sensor.victron_omvormer_efficientie",
      power_entity: "sensor.jk_bms_power",
      hours_to_show: 24,
      aggregation_minutes: 5,
      power_threshold: 50,
      refresh_interval: 60,
      glow_intensity: 0.32
    };
  }

  setConfig(config) {
    if (!config?.efficiency_entity || !config?.power_entity) {
      throw new Error("Victron efficiency card: efficiency_entity en power_entity zijn verplicht.");
    }
    const rawGlow = finite(config.glow_intensity);
    this._config = {
      title: "Victron MultiPlus-II Efficiëntie",
      subtitle: "Omvormer & accu · 5-minutenwaarden",
      hours_to_show: 24,
      aggregation_minutes: 5,
      power_threshold: 50,
      refresh_interval: 60,
      chart_height: 330,
      efficiency_color: "#34d399",
      charge_color: "#38bdf8",
      discharge_color: "#818cf8",
      inactive_color: "#64748b",
      positive_label: "Laden",
      negative_label: "Ontladen",
      show_legend: true,
      show_stats: true,
      ...config,
      glow_intensity: rawGlow == null ? 0.32 : clamp(rawGlow, 0, 1)
    };
    this._selectedIndex = null;
    this._restartTimer();
    this._refresh(true);
  }

  set hass(value) {
    const first = !this._hass;
    this._hass = value;
    this._render();
    if (first) this._refresh(true);
  }

  getCardSize() { return 8; }

  connectedCallback() {
    this._restartTimer();
    this._refresh(true);
  }

  disconnectedCallback() {
    if (this._timer) window.clearInterval(this._timer);
    this._timer = null;
  }

  _restartTimer() {
    if (this._timer) window.clearInterval(this._timer);
    if (!this.isConnected || !this._config) return;
    const seconds = Math.max(30, finite(this._config.refresh_interval) || 60);
    this._timer = window.setInterval(() => this._refresh(true), seconds * 1000);
  }

  async _refresh(force = false) {
    if (!this._hass || !this._config || (this._refreshPromise && !force)) return this._refreshPromise;
    if (this._refreshPromise) return this._refreshPromise;
    const end = new Date();
    const start = new Date(end.getTime() - Math.max(1, finite(this._config.hours_to_show) || 24) * 3600000);
    const ids = [this._config.efficiency_entity, this._config.power_entity];
    const path = `history/period/${start.toISOString()}?filter_entity_id=${encodeURIComponent(ids.join(","))}&end_time=${encodeURIComponent(end.toISOString())}&minimal_response`;
    this._loading = true;
    this._error = "";
    this._render();
    this._refreshPromise = this._hass.callApi("GET", path)
      .then((history) => {
        const parsed = parseHistory(history, ids);
        this._buckets = aggregateHistory(
          parsed.get(this._config.efficiency_entity) || [],
          parsed.get(this._config.power_entity) || [],
          start.getTime(),
          end.getTime(),
          Math.max(1, finite(this._config.aggregation_minutes) || 5),
          Math.max(0, finite(this._config.power_threshold) ?? 50)
        );
        this._selectedIndex = this._buckets.length ? this._buckets.length - 1 : null;
      })
      .catch((error) => { this._error = error?.message || String(error); })
      .finally(() => {
        this._loading = false;
        this._refreshPromise = null;
        this._render();
      });
    return this._refreshPromise;
  }

  _stats() {
    const threshold = Math.max(0, finite(this._config.power_threshold) ?? 50);
    const active = this._buckets.filter((bucket) => bucket.active && Number.isFinite(bucket.efficiency));
    const powers = this._buckets.filter((bucket) => Number.isFinite(bucket.power));
    const activeAverage = active.length ? active.reduce((sum, bucket) => sum + bucket.efficiency, 0) / active.length : null;
    const peak = powers.length ? Math.max(...powers.map((bucket) => Math.abs(bucket.power))) : null;
    const energy = powers.reduce((sum, bucket) => sum + Math.abs(bucket.power) * ((bucket.end - bucket.start) / 3600000) / 1000, 0);
    const efficiencyState = finite(this._hass?.states?.[this._config.efficiency_entity]?.state);
    const powerState = finite(this._hass?.states?.[this._config.power_entity]?.state);
    const currentEfficiency = powerState != null && Math.abs(powerState) < threshold ? 0 : efficiencyState;
    return { activeAverage, peak, energy, currentEfficiency, currentPower: powerState };
  }

  _glow(c, stats) {
    const base = c.glow_intensity ?? 0.32;
    const threshold = Math.max(0, finite(c.power_threshold) ?? 50);
    const power = stats.currentPower;
    if (Number.isFinite(power) && power >= threshold) {
      return { rgb: hexToRgb(c.charge_color, "56, 189, 248"), alpha: +base.toFixed(3) };
    }
    if (Number.isFinite(power) && power <= -threshold) {
      return { rgb: hexToRgb(c.discharge_color, "129, 140, 248"), alpha: +base.toFixed(3) };
    }
    return { rgb: hexToRgb(c.inactive_color, "100, 116, 139"), alpha: +(base * 0.68).toFixed(3) };
  }

  _render() {
    if (!this._config || !this._hass) return;
    const c = this._config;
    const stats = this._stats();
    const glow = this._glow(c, stats);
    this.shadowRoot.innerHTML = `
      <style>${this._styles()}</style>
      <ha-card style="--glow-rgb:${glow.rgb};--glow-alpha:${glow.alpha}">
        <div class="shell">
          <header>
            <div class="identity"><div class="icon">⚡</div><div><h2>${escapeHtml(c.title)}</h2><p>${escapeHtml(c.subtitle)}</p></div></div>
            <div class="status ${this._loading ? "loading" : ""}">${this._loading ? "Vernieuwen…" : `${c.hours_to_show} uur`}</div>
          </header>
          ${c.show_stats ? `<section class="stats">
            ${this._stat("EFFICIËNTIE", Number.isFinite(stats.currentEfficiency) ? `${stats.currentEfficiency.toFixed(1)}%` : "--", "Actueel")}
            ${this._stat("ACTIEF GEMIDDELDE", Number.isFinite(stats.activeAverage) ? `${stats.activeAverage.toFixed(1)}%` : "--", `Boven ${c.power_threshold} W`)}
            ${this._stat("ACCUVERMOGEN", formatPower(stats.currentPower), stats.currentPower >= 0 ? c.positive_label : c.negative_label)}
            ${this._stat("PIEK / DOORZET", formatPower(stats.peak), formatEnergy(stats.energy))}
          </section>` : ""}
          ${this._error ? `<div class="warning">Historie kon niet worden geladen: ${escapeHtml(this._error)}</div>` : ""}
          ${this._buckets.length ? this._chart(c) : `<div class="empty">${this._loading ? "Historie laden…" : "Geen historie beschikbaar."}</div>`}
        </div>
      </ha-card>`;
    this._bindEvents();
  }

  _stat(label, value, detail) {
    return `<article><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><small>${escapeHtml(detail)}</small></article>`;
  }

  _chart(c) {
    const width = 720;
    const height = clamp(finite(c.chart_height) || 330, 260, 520);
    const pad = { left: 48, right: 48, top: 22, bottom: 32 };
    const gap = 34;
    const plotW = width - pad.left - pad.right;
    const available = height - pad.top - pad.bottom - gap;
    const efficiencyH = available * 0.57;
    const powerTop = pad.top + efficiencyH + gap;
    const powerH = available - efficiencyH;
    const first = this._buckets[0].start;
    const last = this._buckets.at(-1).end;
    const x = (time) => pad.left + ((time - first) / Math.max(1, last - first)) * plotW;
    const yEfficiency = (value) => pad.top + (1 - clamp(value, 0, 100) / 100) * efficiencyH;
    const peak = Math.max(100, ...this._buckets.map((bucket) => Math.abs(bucket.power || 0)));
    const yPower = (value) => powerTop + powerH / 2 - (value / peak) * (powerH / 2);

    const efficiencySegments = this._buckets.slice(1).map((bucket, index) => {
      const previous = this._buckets[index];
      if (!Number.isFinite(previous.efficiency) || !Number.isFinite(bucket.efficiency)) return "";
      const color = previous.active && bucket.active ? c.efficiency_color : c.inactive_color;
      return `<path d="M${x((previous.start + previous.end) / 2).toFixed(2)},${yEfficiency(previous.efficiency).toFixed(2)} L${x((bucket.start + bucket.end) / 2).toFixed(2)},${yEfficiency(bucket.efficiency).toFixed(2)}" fill="none" stroke="${escapeHtml(color)}" stroke-width="2.2" vector-effect="non-scaling-stroke"/>`;
    }).join("");

    const barWidth = Math.max(1, (plotW / Math.max(1, this._buckets.length)) * 0.78);
    const powerBars = this._buckets.map((bucket) => {
      if (!Number.isFinite(bucket.power)) return "";
      const center = x((bucket.start + bucket.end) / 2);
      const zero = yPower(0);
      const valueY = yPower(bucket.power);
      const color = bucket.power >= 0 ? c.charge_color : c.discharge_color;
      return `<rect x="${(center - barWidth / 2).toFixed(2)}" y="${Math.min(zero, valueY).toFixed(2)}" width="${barWidth.toFixed(2)}" height="${Math.max(1, Math.abs(zero - valueY)).toFixed(2)}" rx="1" fill="${escapeHtml(color)}" opacity=".78"/>`;
    }).join("");

    const grid = [0, 50, 100].map((value) => `<line class="grid" x1="${pad.left}" y1="${yEfficiency(value)}" x2="${width - pad.right}" y2="${yEfficiency(value)}"/><text class="axis" x="${pad.left - 8}" y="${yEfficiency(value) + 4}" text-anchor="end">${value}%</text>`).join("") +
      `<line class="grid" x1="${pad.left}" y1="${yPower(0)}" x2="${width - pad.right}" y2="${yPower(0)}"/><text class="axis" x="${width - pad.right + 8}" y="${powerTop + 4}">${formatPower(peak)}</text><text class="axis" x="${width - pad.right + 8}" y="${powerTop + powerH + 4}">-${formatPower(peak)}</text>`;

    const overlays = this._buckets.map((bucket, index) => `<rect class="hit ${index === this._selectedIndex ? "selected" : ""}" data-index="${index}" x="${x(bucket.start).toFixed(2)}" y="${pad.top}" width="${Math.max(2, x(bucket.end) - x(bucket.start)).toFixed(2)}" height="${(powerTop + powerH - pad.top).toFixed(2)}" tabindex="0" role="button"/>`).join("");

    const selected = this._buckets[this._selectedIndex ?? this._buckets.length - 1];
    const locale = this._hass.locale?.language || navigator.language || "nl-NL";
    const time = selected ? new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(new Date(selected.start)) : "--";

    return `<div class="chart-head"><div class="legend">${c.show_legend ? `<span><i style="background:${c.efficiency_color}"></i>Efficiëntie</span><span><i style="background:${c.charge_color}"></i>${escapeHtml(c.positive_label)}</span><span><i style="background:${c.discharge_color}"></i>${escapeHtml(c.negative_label)}</span>` : ""}</div><div class="selection">${escapeHtml(time)} · ${Number.isFinite(selected?.efficiency) ? `${selected.efficiency.toFixed(1)}%` : "--"} · ${formatPower(selected?.power)}</div></div>
      <div class="chart"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Victron efficiëntie en accuvermogen">${grid}${efficiencySegments}${powerBars}${overlays}</svg></div>`;
  }

  _bindEvents() {
    this.shadowRoot.querySelectorAll("[data-index]").forEach((hit) => {
      const select = () => { this._selectedIndex = Number(hit.dataset.index); this._render(); };
      hit.addEventListener("pointerenter", select);
      hit.addEventListener("click", select);
      hit.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); select(); }
      });
    });
  }

  _styles() {
    return `
      :host { display:block; color:var(--primary-text-color,#f3f4f6); font-family:var(--paper-font-body1_-_font-family,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif); }
      *, *::before, *::after { box-sizing:border-box; }
      ha-card { position:relative; isolation:isolate; overflow:hidden; border:1px solid color-mix(in srgb,var(--divider-color,#64748b) 52%,transparent); border-radius:var(--ha-card-border-radius,24px); background:var(--ha-card-background,var(--card-background-color,#111827)); }
      ha-card::before { content:""; position:absolute; inset:0; pointer-events:none; z-index:0; background:radial-gradient(320px circle at 32px 32px, rgba(var(--glow-rgb, 56, 189, 248), var(--glow-alpha, 0.32)) 0%, rgba(var(--glow-rgb, 56, 189, 248), calc(var(--glow-alpha, 0.32) * 0.35)) 38%, transparent 72%); }
      .shell { position:relative; z-index:1; padding:22px; }
      header { display:flex; align-items:center; justify-content:space-between; gap:16px; }
      .identity { display:flex; align-items:center; gap:13px; min-width:0; }
      .icon { display:grid; place-items:center; width:43px; height:43px; flex:0 0 43px; border-radius:14px; color:rgb(var(--glow-rgb, 56, 189, 248)); background:rgba(var(--glow-rgb, 56, 189, 248),.16); border:1px solid rgba(var(--glow-rgb, 56, 189, 248),.32); font-size:22px; }
      h2 { margin:0; font-size:18px; line-height:1.2; }
      p { margin:5px 0 0; color:var(--secondary-text-color,#9ca3af); font-size:13px; }
      .status { padding:7px 10px; border:1px solid rgba(var(--glow-rgb, 100, 116, 139),.32); border-radius:999px; background:rgba(var(--glow-rgb, 100, 116, 139),.10); color:var(--secondary-text-color,#9ca3af); font-size:11px; white-space:nowrap; }
      .status.loading { color:#38bdf8; }
      .stats { display:grid; grid-template-columns:repeat(4,1fr); gap:9px; margin-top:20px; }
      .stats article { min-width:0; padding:13px; border:1px solid color-mix(in srgb,var(--divider-color,#64748b) 45%,transparent); border-radius:15px; background:color-mix(in srgb,var(--secondary-background-color,#1f2937) 84%,transparent); }
      .stats span { display:block; color:var(--secondary-text-color,#9ca3af); font-size:9px; font-weight:800; letter-spacing:.04em; }
      .stats strong { display:block; margin:10px 0 7px; font-size:18px; white-space:nowrap; }
      .stats small { display:block; color:var(--secondary-text-color,#9ca3af); font-size:10px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .chart-head { display:flex; justify-content:space-between; gap:14px; align-items:center; margin-top:20px; }
      .legend { display:flex; flex-wrap:wrap; gap:8px 15px; color:var(--secondary-text-color,#9ca3af); font-size:11px; }
      .legend span { display:inline-flex; align-items:center; gap:6px; }
      .legend i { width:9px; height:9px; border-radius:3px; }
      .selection { color:var(--secondary-text-color,#9ca3af); font-size:11px; white-space:nowrap; }
      .chart { margin-top:6px; }
      svg { display:block; width:100%; height:auto; overflow:visible; }
      .grid { stroke:color-mix(in srgb,var(--divider-color,#64748b) 40%,transparent); stroke-width:1; vector-effect:non-scaling-stroke; }
      .axis { fill:var(--secondary-text-color,#9ca3af); font-size:10px; }
      .hit { fill:transparent; cursor:crosshair; outline:none; }
      .hit.selected { fill:color-mix(in srgb,var(--primary-color,#38bdf8) 12%,transparent); stroke:none; }
      .warning { margin-top:14px; padding:11px 13px; border:1px solid rgba(251,146,60,.45); border-radius:12px; color:#fdba74; font-size:12px; }
      .empty { min-height:220px; display:grid; place-items:center; color:var(--secondary-text-color,#9ca3af); }
      @media (max-width:600px) { .shell{padding:18px 16px}.stats{grid-template-columns:repeat(2,1fr)}.chart-head{align-items:flex-start;flex-direction:column}.selection{white-space:normal} }
    `;
  }
}

registerCard({
  type: "victron-efficiency-card",
  element: VictronEfficiencyCard,
  name: "Victron MultiPlus-II Efficiëntie",
  description: "Efficiëntie en accuvermogen met tijdgewogen 5-minutenhistorie."
});
console.info(`%c VICTRON EFFICIENCY CARD v${VICTRON_EFFICIENCY_CARD_VERSION} `, "color:#07131f;background:#34d399;font-weight:700;padding:3px 6px;border-radius:4px");
Object.assign(__exports, { VICTRON_EFFICIENCY_CARD_VERSION, VictronEfficiencyCard, aggregateHistory, timeWeightedAverage });
return __exports;
  },
  "src/cards/energy-flow-card.js": (__require) => {
const __exports = {};
const { registerCard } = __require("src/components/card-registry.js");
const { VERSION: ENERGY_FLOW_CARD_VERSION } = __require("src/version.js");

const SVG_NS = "http://www.w3.org/2000/svg";

const DISCONNECTED_STATES = new Set([
  "",
  "off",
  "false",
  "0",
  "none",
  "unavailable",
  "unknown",
  "disconnected",
  "unplugged",
  "no_ev_connected",
  "not_connected",
]);

function num(v, fallback = 0) {
  if (v === null || v === undefined || v === "" || typeof v === "boolean") return fallback;
  const cleaned = String(v).replace(",", ".").replace(/[^\d.+-]/g, "").trim();
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function parseGlowIntensity(value, fallback = 0) {
  if (value === null || value === undefined || value === "" || typeof value === "boolean") return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? clamp(n, 0, 1) : fallback;
}

function fmtPower(watts) {
  const abs = Math.abs(watts);
  if (abs >= 1000) return `${(abs / 1000).toFixed(1)} kW`;
  return `${Math.round(abs)} W`;
}

function esc(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

class EnergyFlowCard extends HTMLElement {
  setConfig(config) {
    const glowIntensity = parseGlowIntensity(config?.glow_intensity, 0);
    const ambientGlow =
      config?.ambient_glow !== undefined ? Boolean(config.ambient_glow) : glowIntensity > 0;

    this._config = {
      title: "Live Energiebalans",
      subtitle: "Net · Zon · Accu · Huis",
      clickable_entities: true,
      display_zero_lines: true,
      use_new_flow_rate_model: true,
      show_battery_kpis: true,
      efficiency_min_power_w: 50,
      battery_idle_threshold_w: 5,
      cell_imbalance_warn_mv: 15,
      cell_imbalance_alert_mv: 50,
      ...config,
      glow_intensity: ambientGlow ? glowIntensity : 0,
      ambient_glow: ambientGlow,
    };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._update();
  }

  getCardSize() {
    return 6;
  }

  _state(entityId) {
    if (!this._hass || !entityId) return null;
    return this._hass.states[entityId] ?? null;
  }

  _val(entityId, fallback = 0) {
    const s = this._state(entityId);
    if (!s || s.state === "unavailable" || s.state === "unknown") return fallback;
    return num(s.state, fallback);
  }

  _isConnected(cfg) {
    if (!cfg?.connected_entity) return false;
    const s = this._state(cfg.connected_entity);
    if (!s) return false;
    const state = String(s.state ?? "").trim().toLowerCase();
    if (Array.isArray(cfg.connected_states) && cfg.connected_states.length > 0) {
      return cfg.connected_states.map((v) => String(v).trim().toLowerCase()).includes(state);
    }
    if (Array.isArray(cfg.disconnected_states) && cfg.disconnected_states.length > 0) {
      const customOff = cfg.disconnected_states.map((v) => String(v).trim().toLowerCase());
      return state !== "" && state !== "unavailable" && state !== "unknown" && !customOff.includes(state);
    }
    return !DISCONNECTED_STATES.has(state);
  }

  _imbalanceMv(entityId) {
    const s = this._state(entityId);
    if (!s || s.state === "unavailable" || s.state === "unknown") return NaN;
    const raw = num(s.state, NaN);
    if (!Number.isFinite(raw)) return NaN;
    const unit = String(s.attributes?.unit_of_measurement ?? "").trim().toLowerCase();
    if (unit === "mv") return raw;
    if (unit === "v") return raw * 1000;
    return raw > 0 && raw < 1.0 ? raw * 1000 : raw;
  }

  _openMoreInfo(entityId) {
    if (!this._config?.clickable_entities || !entityId) return;
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        bubbles: true,
        composed: true,
        detail: { entityId },
      })
    );
  }

  _socColor(soc) {
    if (!Number.isFinite(soc)) return "var(--text)";
    if (soc < 20) return "#f87171";
    if (soc < 50) return "#fbbf24";
    return "#34d399";
  }

  _effColor(eff) {
    if (!Number.isFinite(eff)) return "#64748b";
    if (eff >= 88) return "#34d399";
    if (eff >= 80) return "#fbbf24";
    return "#f87171";
  }

  _render() {
    if (!this._config) return;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          --bg: var(--ha-card-background, var(--card-background-color, #111827));
          --surface: color-mix(in srgb, var(--secondary-background-color, #1f2937) 84%, transparent);
          --surface-solid: var(--card-background-color, #161b22);
          --border: color-mix(in srgb, var(--divider-color, #64748b) 52%, transparent);
          --text: var(--primary-text-color, #f8fafc);
          --muted: var(--secondary-text-color, #94a3b8);
          --solar: #fbbf24;
          --grid-in: #38bdf8;
          --grid-out: #a78bfa;
          --bat-in: #ec4899;
          --bat-out: #34d399;
          --home: #38bdf8;
          --accent-rgb: 56, 189, 248;
          --glow-alpha: 0;
        }
        ha-card {
          position: relative;
          container-type: inline-size;
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: var(--ha-card-border-radius, 24px);
          padding: 20px 22px 18px;
          color: var(--text);
          overflow: hidden;
          isolation: isolate;
        }
        .ambient-glow {
          display: none;
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          background: radial-gradient(
            320px circle at 32px 32px,
            rgba(var(--accent-rgb), var(--glow-alpha)) 0%,
            rgba(var(--accent-rgb), calc(var(--glow-alpha) * 0.35)) 38%,
            transparent 72%
          );
          transition: opacity 400ms ease;
        }
        ha-card.glow-enabled .ambient-glow {
          display: block;
        }
        .header, .canvas-box, .kpi-grid, .footer {
          position: relative;
          z-index: 1;
        }
        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 14px;
        }
        .head-left {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }
        .icon-badge {
          width: 43px;
          height: 43px;
          border-radius: 14px;
          background: rgba(var(--accent-rgb), 0.16);
          border: 1px solid rgba(var(--accent-rgb), 0.32);
          color: rgb(var(--accent-rgb));
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .icon-badge ha-icon { --mdc-icon-size: 22px; }
        .titles h2 {
          margin: 0;
          font-size: 18px;
          font-weight: 700;
          line-height: 1.2;
          letter-spacing: -0.01em;
        }
        .titles p {
          margin: 2px 0 0;
          font-size: 12.5px;
          color: var(--muted);
          line-height: 1.2;
        }
        .status-pill {
          font-size: 11px;
          font-weight: 700;
          padding: 5px 11px;
          border-radius: 999px;
          background: rgba(var(--accent-rgb), 0.12);
          color: var(--text);
          border: 1px solid rgba(var(--accent-rgb), 0.32);
          white-space: nowrap;
        }
        .canvas-box {
          border: 1px solid var(--border);
          border-radius: 16px;
          background: color-mix(in srgb, var(--secondary-background-color, #1f2937) 42%, transparent);
          padding: 22px 10px 24px;
        }
        .stage {
          position: relative;
          width: 100%;
          aspect-ratio: 440 / 300;
        }
        svg.wires {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          overflow: visible;
          pointer-events: none;
          z-index: 1;
        }
        .wire {
          fill: none;
          stroke-width: 1.5;
          stroke-linecap: round;
          opacity: 0.45;
          transition: opacity 200ms ease;
        }
        .wire.active { opacity: 0.95; }
        .wire.hidden { display: none; }
        .dot { r: 3.4; }
        .node {
          position: absolute;
          transform: translate(-50%, -50%);
          width: 80px;
          height: 80px;
          border-radius: 50%;
          border: 2px solid var(--border);
          background: var(--surface-solid);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1px;
          cursor: pointer;
          user-select: none;
          box-sizing: border-box;
          z-index: 2;
          transition: opacity 200ms ease, border-style 200ms ease, border-color 200ms ease;
        }
        .node.small {
          width: 66px;
          height: 66px;
        }
        .node.connected-idle {
          border-style: dashed;
          opacity: 0.85;
        }
        .node .soc {
          font-size: 10px;
          font-weight: 800;
          line-height: 1.05;
        }
        .node .val, .node .dir {
          font-size: 11px;
          font-weight: 700;
          line-height: 1.15;
          white-space: nowrap;
        }
        .node .dir-in { color: var(--grid-in); }
        .node .dir-out { color: var(--grid-out); }
        .node .bat-in { color: var(--bat-in); }
        .node .bat-out { color: var(--bat-out); }
        .node .sub {
          font-size: 9.5px;
          color: var(--muted);
          line-height: 1.05;
        }
        .node .lbl {
          position: absolute;
          top: calc(100% + 5px);
          font-size: 11px;
          color: var(--muted);
          white-space: nowrap;
          max-width: 118px;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .node.top-lbl .lbl {
          top: auto;
          bottom: calc(100% + 5px);
        }
        .n-grid { left: 15%; top: 50%; border-color: var(--grid-in); }
        .n-solar { left: 50%; top: 18%; border-color: var(--solar); }
        .n-home { left: 85%; top: 50%; border-color: var(--home); }
        .n-battery { left: 50%; top: 82%; border-color: var(--bat-out); }
        .n-slot-0 { left: 85%; top: 18%; }
        .n-slot-1 { left: 85%; top: 82%; }
        .node ha-icon { --mdc-icon-size: 18px; }

        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 9px;
          margin-top: 12px;
        }
        .kpi {
          position: relative;
          border-radius: 15px;
          padding: 11px 12px 11px 14px;
          background: var(--surface);
          border: 1px solid var(--border);
          overflow: hidden;
          cursor: pointer;
          transition: background 180ms ease, border-color 180ms ease;
        }
        .kpi::before {
          content: "";
          position: absolute;
          left: 0;
          top: 9px;
          bottom: 9px;
          width: 3px;
          border-radius: 0 3px 3px 0;
          background: var(--kpi-accent, #38bdf8);
        }
        .kpi-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          margin-bottom: 4px;
        }
        .kpi-lbl {
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: var(--muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .kpi-icon {
          --mdc-icon-size: 15px;
          color: var(--kpi-accent, #38bdf8);
          flex-shrink: 0;
        }
        .kpi-val {
          font-size: 17px;
          font-weight: 700;
          line-height: 1.15;
          white-space: nowrap;
        }
        .kpi-sub {
          margin-top: 3px;
          font-size: 10px;
          color: var(--muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .kpi.imb-ok {
          --kpi-accent: #10b981;
          border-color: rgba(16, 185, 129, 0.42);
        }
        .kpi.imb-warn {
          --kpi-accent: #f97316;
          background: rgba(249, 115, 22, 0.18);
          border-color: #f97316;
        }
        .kpi.imb-alert {
          --kpi-accent: #ef4444;
          background: rgba(239, 68, 68, 0.24);
          border-color: #ef4444;
        }
        .kpi.imb-alert .kpi-icon {
          animation: imb-pulse 1.5s infinite ease-in-out;
        }
        @keyframes imb-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.35; transform: scale(0.9); }
        }

        .footer {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          margin-top: 12px;
          padding: 0 2px;
          font-size: 12px;
          color: var(--muted);
        }
        .footer b {
          color: var(--text);
          font-weight: 700;
          margin-left: 4px;
        }

        @container (max-width: 320px) {
          .kpi-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 600px) {
          ha-card { padding: 18px 16px 16px; }
          .node { width: 72px; height: 72px; }
          .node.small { width: 58px; height: 58px; }
        }
      </style>
      <ha-card>
        <div class="ambient-glow"></div>
        <div class="header">
          <div class="head-left">
            <div class="icon-badge"><ha-icon data-head-icon icon="mdi:home-lightning-bolt-outline"></ha-icon></div>
            <div class="titles">
              <h2>${esc(this._config.title)}</h2>
              <p>${esc(this._config.subtitle)}</p>
            </div>
          </div>
          <div class="status-pill" data-status>Live</div>
        </div>

        <div class="canvas-box">
          <div class="stage">
            <svg class="wires" viewBox="0 0 440 300">
              <path id="p-solar-home" class="wire" vector-effect="non-scaling-stroke" stroke="var(--solar)" d="M 229 86 L 229 98 C 229 138 242 138 272 138 L 342 138" />
              <path id="p-solar-grid" class="wire" vector-effect="non-scaling-stroke" stroke="var(--grid-out)" d="M 211 86 L 211 98 C 211 138 198 138 168 138 L 98 138" />
              <path id="p-solar-bat" class="wire" vector-effect="non-scaling-stroke" stroke="var(--bat-in)" d="M 220 86 L 220 214" />
              <path id="p-grid-home" class="wire" vector-effect="non-scaling-stroke" stroke="var(--grid-in)" d="M 98 150 L 342 150" />
              <path id="p-bat-home" class="wire" vector-effect="non-scaling-stroke" stroke="var(--bat-out)" d="M 229 214 L 229 202 C 229 162 242 162 272 162 L 342 162" />
              <path id="p-grid-bat" class="wire" vector-effect="non-scaling-stroke" stroke="var(--grid-out)" d="M 98 162 L 168 162 C 198 162 211 162 211 202 L 211 214" />
              <path id="p-slot-0" class="wire hidden" vector-effect="non-scaling-stroke" stroke="#4caf50" d="M 374 118 L 374 82" />
              <path id="p-slot-1" class="wire hidden" vector-effect="non-scaling-stroke" stroke="#ff9800" d="M 374 182 L 374 218" />
            </svg>

            <div class="node n-grid top-lbl" data-role="grid">
              <ha-icon icon="mdi:transmission-tower"></ha-icon>
              <div class="dir dir-out" data-grid-out>← 0 W</div>
              <div class="dir dir-in" data-grid-in>→ 0 W</div>
              <div class="lbl">Net</div>
            </div>

            <div class="node n-solar top-lbl" data-role="solar">
              <ha-icon icon="mdi:solar-power"></ha-icon>
              <div class="val" data-val="solar">0 W</div>
              <div class="lbl">Zon</div>
            </div>

            <div class="node n-home" data-role="home">
              <ha-icon icon="mdi:home"></ha-icon>
              <div class="val" data-val="home">0 W</div>
              <div class="lbl">Huis</div>
            </div>

            <div class="node n-battery" data-role="battery">
              <div class="soc" data-soc="battery"></div>
              <ha-icon data-icon="battery" icon="mdi:battery"></ha-icon>
              <div class="dir bat-in" data-bat-in>↓ 0 W</div>
              <div class="dir bat-out" data-bat-out>↑ 0 W</div>
              <div class="lbl">Accu</div>
            </div>

            <div class="node small n-slot-0 top-lbl" data-role="slot0" style="display:none">
              <ha-icon data-icon="slot0" icon="mdi:flash"></ha-icon>
              <div class="val" data-val="slot0">0 W</div>
              <div class="sub" data-sub="slot0"></div>
              <div class="lbl" data-lbl="slot0"></div>
            </div>

            <div class="node small n-slot-1" data-role="slot1" style="display:none">
              <ha-icon data-icon="slot1" icon="mdi:flash"></ha-icon>
              <div class="val" data-val="slot1">0 W</div>
              <div class="sub" data-sub="slot1"></div>
              <div class="lbl" data-lbl="slot1"></div>
            </div>
          </div>
        </div>

        <div class="kpi-grid" data-kpi-grid style="display:none">
          <div class="kpi" data-kpi="efficiency" style="--kpi-accent:#34d399">
            <div class="kpi-head">
              <span class="kpi-lbl">Efficiëntie</span>
              <ha-icon class="kpi-icon" icon="mdi:gauge"></ha-icon>
            </div>
            <div class="kpi-val" data-kpi-val="efficiency">--</div>
            <div class="kpi-sub" data-kpi-sub="efficiency">Stand-by</div>
          </div>

          <div class="kpi" data-kpi="voltage" style="--kpi-accent:#818cf8">
            <div class="kpi-head">
              <span class="kpi-lbl">Spanning</span>
              <ha-icon class="kpi-icon" icon="mdi:current-dc"></ha-icon>
            </div>
            <div class="kpi-val" data-kpi-val="voltage">--</div>
            <div class="kpi-sub" data-kpi-sub="voltage">DC-bus</div>
          </div>

          <div class="kpi imb-ok" data-kpi="imbalance">
            <div class="kpi-head">
              <span class="kpi-lbl">Onbalans</span>
              <ha-icon class="kpi-icon" icon="mdi:delta"></ha-icon>
            </div>
            <div class="kpi-val" data-kpi-val="imbalance">--</div>
            <div class="kpi-sub" data-kpi-sub="imbalance">Binnen marge</div>
          </div>
        </div>

        <div class="footer">
          <span>Zelfvoorziening <b data-foot-self>--</b></span>
          <span>Net <b data-foot-grid>0 W</b></span>
          <span data-foot-bat-wrap>Accu <b data-foot-bat>--</b></span>
        </div>
      </ha-card>
    `;

    this._syncDots();
    this._update();
  }

  _syncDots() {
    const svg = this.shadowRoot?.querySelector("svg.wires");
    if (!svg) return;
    svg.querySelectorAll(".dot").forEach((d) => d.remove());

    const defs = [
      ["p-solar-home", "var(--solar)", "sh"],
      ["p-solar-grid", "var(--grid-out)", "sg"],
      ["p-solar-bat", "var(--bat-in)", "sb"],
      ["p-grid-home", "var(--grid-in)", "gh"],
      ["p-bat-home", "var(--bat-out)", "bh"],
      ["p-grid-bat", "var(--grid-out)", "gb"],
      ["p-slot-0", "#4caf50", "s0"],
      ["p-slot-1", "#ff9800", "s1"],
    ];

    for (const [pathId, fill, key] of defs) {
      if (!svg.querySelector(`#${pathId}`)) continue;
      const circle = document.createElementNS(SVG_NS, "circle");
      circle.setAttribute("class", "dot");
      circle.setAttribute("fill", fill);
      circle.dataset.key = key;
      const anim = document.createElementNS(SVG_NS, "animateMotion");
      anim.setAttribute("dur", "2.2s");
      anim.setAttribute("repeatCount", "indefinite");
      const mpath = document.createElementNS(SVG_NS, "mpath");
      mpath.setAttributeNS("http://www.w3.org/1999/xlink", "href", `#${pathId}`);
      mpath.setAttribute("href", `#${pathId}`);
      anim.appendChild(mpath);
      circle.appendChild(anim);
      circle.style.display = "none";
      svg.appendChild(circle);
    }
  }

  _setFlow(key, pathId, watts, reverse = false, color = null, forceHide = false) {
    const path = this.shadowRoot?.querySelector(`#${pathId}`);
    const dot = this.shadowRoot?.querySelector(`.dot[data-key="${key}"]`);
    const showZero = this._config?.display_zero_lines !== false;
    const active = !forceHide && Math.abs(watts) > 5;

    if (path) {
      path.classList.toggle("hidden", forceHide || (!active && !showZero));
      path.classList.toggle("active", active);
      if (color) path.setAttribute("stroke", color);
    }
    if (!dot) return;
    if (color) dot.setAttribute("fill", color);
    dot.style.display = active ? "" : "none";
    const anim = dot.querySelector("animateMotion");
    if (!anim || !active) return;

    const dur = this._config?.use_new_flow_rate_model
      ? Math.max(0.75, Math.min(4.5, 2400 / Math.max(150, Math.abs(watts))))
      : 2.0;
    anim.setAttribute("dur", `${dur.toFixed(2)}s`);
    anim.setAttribute("keyPoints", reverse ? "1;0" : "0;1");
    anim.setAttribute("keyTimes", "0;1");
    anim.setAttribute("calcMode", "linear");
  }

  _update() {
    if (!this.shadowRoot || !this._hass || !this._config) return;
    const ents = this._config.entities || {};
    const batCfg = ents.battery || {};
    const idleW = Math.max(0, num(this._config.battery_idle_threshold_w, 5));

    const gridW = this._val(ents.grid?.entity);
    const solarW = Math.max(0, this._val(ents.solar?.entity));
    const homeW = Math.max(0, this._val(ents.home?.entity));

    const rawBatW = this._val(batCfg.entity);
    const batCharge = batCfg.invert_state ? Math.max(0, rawBatW) : Math.max(0, -rawBatW);
    const batDischarge = batCfg.invert_state ? Math.max(0, -rawBatW) : Math.max(0, rawBatW);
    const isCharging = batCharge > idleW && batCharge > batDischarge;
    const isDischarging = batDischarge > idleW && batDischarge > batCharge;

    const gridImport = Math.max(0, gridW);
    const gridExport = Math.max(0, -gridW);

    const setText = (sel, txt) => {
      const el = this.shadowRoot.querySelector(sel);
      if (el) el.textContent = txt;
    };

    setText("[data-grid-out]", `← ${fmtPower(gridExport)}`);
    setText("[data-grid-in]", `→ ${fmtPower(gridImport)}`);
    setText('[data-val="solar"]', fmtPower(solarW));
    setText('[data-val="home"]', fmtPower(homeW));
    setText("[data-bat-in]", `↓ ${fmtPower(batCharge)}`);
    setText("[data-bat-out]", `↑ ${fmtPower(batDischarge)}`);

    const batNode = this.shadowRoot.querySelector('.node[data-role="battery"]');
    const batIcon = this.shadowRoot.querySelector('[data-icon="battery"]');
    if (batNode) {
      batNode.style.borderColor = isCharging
        ? "var(--bat-in)"
        : isDischarging
          ? "var(--bat-out)"
          : "var(--border)";
    }
    if (batIcon) {
      batIcon.setAttribute(
        "icon",
        isCharging ? "mdi:battery-charging" : isDischarging ? "mdi:battery-arrow-up" : "mdi:battery"
      );
      batIcon.style.color = isCharging
        ? "var(--bat-in)"
        : isDischarging
          ? "var(--bat-out)"
          : "var(--muted)";
    }

    const socRaw = batCfg.state_of_charge ? this._state(batCfg.state_of_charge)?.state : null;
    const socNum = socRaw && socRaw !== "unavailable" && socRaw !== "unknown" ? num(socRaw, NaN) : NaN;
    const socEl = this.shadowRoot.querySelector('[data-soc="battery"]');
    if (socEl) {
      if (Number.isFinite(socNum)) {
        socEl.textContent = `${Math.round(socNum)}%`;
        socEl.style.color = batCfg.color_state_of_charge_value ? this._socColor(socNum) : "var(--text)";
      } else {
        socEl.textContent = "";
      }
    }

    const indList = Array.isArray(ents.individual) ? ents.individual : [];
    const visibleInds = indList
      .map((cfg) => {
        const w = this._val(cfg.entity);
        const connected = this._isConnected(cfg);
        return { cfg, w, connected };
      })
      .filter(({ cfg, w, connected }) => cfg.display_zero !== false || connected || Math.abs(w) > 5)
      .slice(0, 2);

    const clickMap = {
      grid: ents.grid?.entity,
      solar: ents.solar?.entity,
      home: ents.home?.entity,
      battery: batCfg.entity,
      slot0: visibleInds[0]?.cfg?.entity,
      slot1: visibleInds[1]?.cfg?.entity,
    };
    this.shadowRoot.querySelectorAll(".node").forEach((el) => {
      el.onclick = () => this._openMoreInfo(clickMap[el.dataset.role]);
    });

    [0, 1].forEach((slotIdx) => {
      const item = visibleInds[slotIdx];
      const node = this.shadowRoot.querySelector(`[data-role="slot${slotIdx}"]`);
      if (!node) return;
      if (!item) {
        node.style.display = "none";
        this._setFlow(`s${slotIdx}`, `p-slot-${slotIdx}`, 0, false, null, true);
        return;
      }
      const { cfg, w, connected } = item;
      node.style.display = "";
      node.classList.toggle("connected-idle", connected && Math.abs(w) <= 5);
      const color = cfg.color || (slotIdx === 0 ? "#4caf50" : "#ff9800");
      node.style.borderColor = color;
      const iconEl = node.querySelector(`[data-icon="slot${slotIdx}"]`);
      if (iconEl) {
        iconEl.setAttribute("icon", cfg.icon || "mdi:flash");
        iconEl.style.color = color;
      }
      setText(`[data-lbl="slot${slotIdx}"]`, cfg.name || `Apparaat ${slotIdx + 1}`);
      setText(`[data-val="slot${slotIdx}"]`, fmtPower(w));

      const secEnt = cfg.secondary_info?.entity;
      const secState = secEnt ? this._state(secEnt)?.state : null;
      const secUnit = cfg.secondary_info?.unit_of_measurement ?? "";
      setText(
        `[data-sub="slot${slotIdx}"]`,
        secState && secState !== "unavailable" && secState !== "unknown"
          ? `${Math.round(num(secState))}${secUnit}`
          : ""
      );
      this._setFlow(`s${slotIdx}`, `p-slot-${slotIdx}`, w, false, color, false);
    });

    const solarToHome = Math.min(solarW, homeW);
    const solarRem = Math.max(0, solarW - solarToHome);
    const solarToBat = Math.min(solarRem, batCharge);
    const solarToGrid = Math.min(Math.max(0, solarRem - solarToBat), gridExport);

    const homeAfterSolar = Math.max(0, homeW - solarToHome);
    const batToHome = Math.min(batDischarge, homeAfterSolar);
    const gridToHome = Math.min(gridImport, Math.max(0, homeAfterSolar - batToHome));

    const gridToBat = Math.min(Math.max(0, gridImport - gridToHome), Math.max(0, batCharge - solarToBat));
    const batToGrid = Math.min(Math.max(0, batDischarge - batToHome), Math.max(0, gridExport - solarToGrid));

    this._setFlow("sh", "p-solar-home", solarToHome, false);
    this._setFlow("sg", "p-solar-grid", solarToGrid, false);
    this._setFlow("sb", "p-solar-bat", solarToBat, false);
    this._setFlow("gh", "p-grid-home", gridToHome, false);
    this._setFlow("bh", "p-bat-home", batToHome, false);

    if (batToGrid > 5) {
      this._setFlow("gb", "p-grid-bat", batToGrid, true, "var(--bat-out)");
    } else {
      this._setFlow("gb", "p-grid-bat", gridToBat, false, "var(--grid-out)");
    }

    const kpiGrid = this.shadowRoot.querySelector("[data-kpi-grid]");
    const showKpis =
      Boolean(this._config.show_battery_kpis) &&
      Boolean(batCfg.efficiency || batCfg.voltage || batCfg.cell_imbalance);
    if (kpiGrid) kpiGrid.style.display = showKpis ? "" : "none";

    if (showKpis) {
      const kpiEntities = {
        efficiency: batCfg.efficiency,
        voltage: batCfg.voltage,
        imbalance: batCfg.cell_imbalance,
      };
      this.shadowRoot.querySelectorAll(".kpi").forEach((el) => {
        el.onclick = () => this._openMoreInfo(kpiEntities[el.dataset.kpi]);
      });

      const minPower = num(this._config.efficiency_min_power_w, 50);
      const batAbsW = Math.max(batCharge, batDischarge);
      const effRaw = batCfg.efficiency ? this._state(batCfg.efficiency)?.state : null;
      const effNum = effRaw && effRaw !== "unavailable" && effRaw !== "unknown" ? num(effRaw, NaN) : NaN;
      const effTile = this.shadowRoot.querySelector('[data-kpi="efficiency"]');

      if (batAbsW >= minPower && Number.isFinite(effNum)) {
        const clamped = clamp(effNum, 0, 100);
        if (effTile) effTile.style.setProperty("--kpi-accent", this._effColor(clamped));
        setText('[data-kpi-val="efficiency"]', `${clamped.toFixed(1)}%`);
        setText(
          '[data-kpi-sub="efficiency"]',
          isCharging ? "Laden" : isDischarging ? "Ontladen" : "Stand-by"
        );
      } else {
        if (effTile) effTile.style.setProperty("--kpi-accent", "#64748b");
        setText('[data-kpi-val="efficiency"]', "--");
        setText('[data-kpi-sub="efficiency"]', `Stand-by (< ${minPower} W)`);
      }

      const voltRaw = batCfg.voltage ? this._state(batCfg.voltage)?.state : null;
      const voltNum = voltRaw && voltRaw !== "unavailable" && voltRaw !== "unknown" ? num(voltRaw, NaN) : NaN;
      setText('[data-kpi-val="voltage"]', Number.isFinite(voltNum) ? `${voltNum.toFixed(2)} V` : "--");
      setText('[data-kpi-sub="voltage"]', Number.isFinite(voltNum) ? `${(voltNum / 16).toFixed(3)} V/cel` : "DC-bus");

      const imbMv = batCfg.cell_imbalance ? this._imbalanceMv(batCfg.cell_imbalance) : NaN;
      const imbTile = this.shadowRoot.querySelector('[data-kpi="imbalance"]');
      const warnMv = num(this._config.cell_imbalance_warn_mv, 15);
      const alertMv = num(this._config.cell_imbalance_alert_mv, 50);

      if (imbTile) {
        imbTile.classList.remove("imb-ok", "imb-warn", "imb-alert");
        if (Number.isFinite(imbMv) && imbMv >= alertMv) {
          imbTile.classList.add("imb-alert");
          setText('[data-kpi-sub="imbalance"]', `Alarm (≥ ${alertMv} mV)`);
        } else if (Number.isFinite(imbMv) && imbMv >= warnMv) {
          imbTile.classList.add("imb-warn");
          setText('[data-kpi-sub="imbalance"]', `Let op (≥ ${warnMv} mV)`);
        } else {
          imbTile.classList.add("imb-ok");
          setText('[data-kpi-sub="imbalance"]', "Binnen marge");
        }
      }
      setText('[data-kpi-val="imbalance"]', Number.isFinite(imbMv) ? `${imbMv.toFixed(1)} mV` : "--");
    }

    let statusText = "In balans";
    let accentRgb = "100, 116, 139";
    let factor = 0.68;
    const solarCoversMajority = solarW > 50 && solarW >= homeW * 0.5 && solarW > batDischarge;

    if (gridExport > 30) {
      statusText = "Teruglevering";
      accentRgb = "251, 191, 36";
      factor = 1.0;
    } else if (isDischarging && gridImport <= 30 && batDischarge >= solarW) {
      statusText = "Op accu";
      accentRgb = "52, 211, 153";
      factor = 1.0;
    } else if (solarCoversMajority && gridImport <= 30) {
      statusText = "Op zon";
      accentRgb = "251, 191, 36";
      factor = 1.0;
    } else if (isCharging) {
      statusText = "Accu laadt";
      accentRgb = "236, 72, 153";
      factor = 1.0;
    } else if (gridImport > 30) {
      statusText = "Netimport";
      accentRgb = "56, 189, 248";
      factor = 1.0;
    }

    const haCard = this.shadowRoot.querySelector("ha-card");
    const glowEnabled = Boolean(this._config.ambient_glow) && this._config.glow_intensity > 0;
    if (haCard) haCard.classList.toggle("glow-enabled", glowEnabled);

    this.style.setProperty("--accent-rgb", accentRgb);
    this.style.setProperty(
      "--glow-alpha",
      glowEnabled ? String(+(this._config.glow_intensity * factor).toFixed(3)) : "0"
    );
    setText("[data-status]", statusText);

    const selfPct = homeW > 5 ? Math.round(Math.min(100, Math.max(0, ((homeW - gridToHome) / homeW) * 100))) : 100;
    setText("[data-foot-self]", `${selfPct}%`);
    setText("[data-foot-grid]", gridImport > 5 ? `+${fmtPower(gridImport)}` : gridExport > 5 ? `-${fmtPower(gridExport)}` : "0 W");

    const footBatWrap = this.shadowRoot.querySelector("[data-foot-bat-wrap]");
    if (footBatWrap) footBatWrap.style.display = showKpis ? "none" : "";
    setText(
      "[data-foot-bat]",
      Number.isFinite(socNum)
        ? `${Math.round(socNum)}% (${isDischarging ? `-${fmtPower(batDischarge)}` : isCharging ? `+${fmtPower(batCharge)}` : "idle"})`
        : "--"
    );
  }
}

registerCard({
  type: "energy-flow-card",
  element: EnergyFlowCard,
  name: "Live Energiebalans",
  description: "Live energiebalans met optionele ambient-gloed en accu-KPI's.",
});
console.info(`%c ENERGY FLOW CARD v${ENERGY_FLOW_CARD_VERSION} `, "color:#07131f;background:#38bdf8;font-weight:700;padding:3px 6px;border-radius:4px");
Object.assign(__exports, { ENERGY_FLOW_CARD_VERSION, EnergyFlowCard });
return __exports;
  }
  };
  const __cache = new Map();
  const __require = (id) => {
    if (__cache.has(id)) return __cache.get(id);
    const factory = __modules[id];
    if (!factory) throw new Error(`Unknown bundled module: ${id}`);
    const exports = factory(__require);
    __cache.set(id, exports);
    return exports;
  };
  __require("src/index.js");
})();
