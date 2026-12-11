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