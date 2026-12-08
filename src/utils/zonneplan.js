import { DEFAULT_TIME_ZONE, SYMBOLS } from "../constants/zonneplan.js";

export function boolValue(value, fallback) {
  if (value === undefined || value === null) return fallback;
  if (typeof value === "boolean") return value;
  if (typeof value === "string") return !["false", "off", "no", "0"].includes(value.toLowerCase());
  return Boolean(value);
}

export function numValue(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function getPath(source, path) {
  if (!source || !path) return undefined;
  return String(path).split(".").reduce((value, key) => value == null ? undefined : value[key], source);
}

export function safeDate(value) {
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value : null;
  if (typeof value !== "string" && typeof value !== "number") return null;
  const result = new Date(value);
  return Number.isFinite(result.getTime()) ? result : null;
}

export function localeFor(hass, configured) {
  return configured || hass?.locale?.language || navigator.language || "nl-NL";
}

export function partsInZone(date, timeZone) {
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

export function dayKey(date, timeZone) {
  const p = partsInZone(date, timeZone);
  return `${p.year}-${p.month}-${p.day}`;
}

export function tomorrowKey(now, timeZone) {
  const p = partsInZone(now, timeZone);
  const noonUtc = new Date(Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day) + 1, 12, 0, 0));
  return noonUtc.toISOString().slice(0, 10);
}

export function minuteOfDay(date, timeZone) {
  const p = partsInZone(date, timeZone);
  return Number(p.hour) * 60 + Number(p.minute);
}

export function formatTime(date, locale, timeZone) {
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(date);
}

export function formatDay(date, locale, timeZone) {
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    weekday: "long",
    day: "numeric",
    month: "long"
  }).format(date);
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function normalizePriceConfig(config) {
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

export function normalizeSustainabilityConfig(config) {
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

export function pricePoints(entity, config) {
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

export function sustainabilityPoints(entity, config) {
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

export function forecastHasDay(entity, forecastAttribute, startPath, key, timeZone) {
  const forecast = entity?.attributes?.[forecastAttribute];
  if (!Array.isArray(forecast)) return false;
  return forecast.some((item) => {
    const start = safeDate(getPath(item, startPath));
    return start && dayKey(start, timeZone) === key;
  });
}

export function priceCategory(value, limits) {
  if (value < limits.cheap) return "cheap";
  if (value < limits.normal) return "normal";
  if (value < limits.high) return "high";
  return "expensive";
}

export function niceMaximum(value) {
  if (!(value > 0)) return 1;
  const rough = value / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const scaled = rough / power;
  const step = (scaled <= 1 ? 1 : scaled <= 2 ? 2 : scaled <= 2.5 ? 2.5 : scaled <= 5 ? 5 : 10) * power;
  return Math.ceil(value / step) * step;
}

export function currentPoint(points, now) {
  return points.find((point) => point.start <= now && now < point.end) || null;
}
