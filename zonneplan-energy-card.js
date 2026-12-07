/*
 * Zonneplan Energy Card for Home Assistant
 * Version 1.1.0
 *
 * This source file intentionally contains ASCII characters only.
 * Visible symbols such as the euro sign, arrows, bullets and dashes are
 * generated with Unicode escape sequences. This prevents mojibake when a
 * file editor, proxy or web server handles the source with a wrong charset.
 */

(() => {
  "use strict";

  const VERSION = "1.1.0";
  const DEFAULT_TIME_ZONE = "Europe/Amsterdam";
  const DAY_EVENT = "zonneplan-energy-card-day-change";

  const SYMBOLS = Object.freeze({
    euro: "\u20ac",
    bullet: "\u00b7",
    dash: "\u2013",
    down: "\u2193",
    lightning: "\u26a1"
  });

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

  class ZonneplanPriceCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._hass = null;
      this._config = null;
      this._selectedDay = "today";
      this._showBare = false;
      this._renderQueued = false;
      this._syncHandler = (event) => {
        if (!this._config || event.detail?.syncId !== this._config.syncId) return;
        if (event.detail.day === "today" || event.detail.day === "tomorrow") {
          this._selectedDay = event.detail.day;
          this.requestRender();
        }
      };
    }

    setConfig(config) {
      if (!config?.entity) throw new Error("Zonneplan price card: 'entity' is required.");
      this._config = normalizePriceConfig(config);
      this._showBare = this._config.barePriceDefault;
      this.requestRender();
    }

    set hass(value) {
      this._hass = value;
      this.requestRender();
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
      window.dispatchEvent(new CustomEvent(DAY_EVENT, {
        detail: { syncId: this._config.syncId, day }
      }));
      this.requestRender();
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
      // The price card only enables Tomorrow when at least one valid price is
      // present. A timestamp without a usable price is not enough.
      const tomorrowAvailable = tomorrowPoints.length > 0;

      // Never leave an unavailable day selected. This is also important when
      // data is reloaded and tomorrow's forecast temporarily disappears.
      if (this._selectedDay === "tomorrow" && !tomorrowAvailable) {
        this._selectedDay = "today";
      }

      const selectedKey = this._selectedDay === "tomorrow" ? tomorrow : today;
      const points = this._selectedDay === "tomorrow" ? tomorrowPoints : todayPoints;
      const locale = localeFor(this._hass, c.locale);
      const dayDate = points[0]?.start || new Date(`${selectedKey}T12:00:00`);
      const current = currentPoint(all, now);
      const stateNumber = Number(entity?.state);
      const currentValue = Number.isFinite(stateNumber) ? stateNumber : current?.price;
      const minimum = points.length ? points.reduce((a, b) => b.price < a.price ? b : a) : null;
      const maximum = points.length ? points.reduce((a, b) => b.price > a.price ? b : a) : null;
      const currentCategory = Number.isFinite(currentValue) ? priceCategory(currentValue, c.limits) : null;
      const fmt = (value) => Number.isFinite(value) ? `${SYMBOLS.euro}${value.toFixed(c.decimals)}/kWh` : "--";
      const range = (p) => p ? `${formatTime(p.start, locale, c.timeZone)}${SYMBOLS.dash}${formatTime(p.end, locale, c.timeZone)}` : "--";
      const categoryLabel = currentCategory ? this.categoryLabel(currentCategory) : "Geen data";
      const dayTitle = formatDay(dayDate, locale, c.timeZone);

      this.shadowRoot.innerHTML = `
        <style>${BASE_STYLE}${this.priceStyle()}</style>
        <ha-card>
          <div class="shell">
            <div class="header">
              <div class="identity">
                <div class="icon" aria-hidden="true">${SYMBOLS.lightning}</div>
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

            ${points.length ? this.priceChart(points, selectedKey, now, c) : this.emptyState(this._selectedDay)}

            ${minimum ? `
              <div class="cheapest">
                <div class="cheapest-icon" aria-hidden="true">${SYMBOLS.down}</div>
                <div class="cheapest-copy">
                  <span>GOEDKOOPSTE KWARTIER</span>
                  <strong>${escapeHtml(range(minimum))}</strong>
                </div>
                <div class="cheapest-price">${escapeHtml(fmt(minimum.price))}</div>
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
        <div class="day-selector" role="group" aria-label="Selecteer dag">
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
          <strong>${escapeHtml(value)}</strong>
          <small>${escapeHtml(detail)}</small>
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

    priceChart(points, selectedKey, now, c) {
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
      const intervalWidth = Math.max(1.5, (c.intervalMinutes / 1440) * plotW * .80);
      const baseline = y(Math.max(0, yMin));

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
        return `<rect x="${xx.toFixed(2)}" y="${yy.toFixed(2)}" width="${intervalWidth.toFixed(2)}" height="${hh.toFixed(2)}" rx="1.5" fill="${escapeHtml(color)}"><title>${escapeHtml(tip)}</title></rect>`;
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
    }

    priceStyle() {
      return `
        .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 22px; }
        .stat { min-width: 0; min-height: 113px; padding: 16px; border: 1px solid var(--zp-border); border-radius: 16px; background: var(--zp-panel); }
        .stat.current { background: color-mix(in srgb, var(--accent-color, #ec4899) 14%, var(--zp-panel)); }
        .stat > span { display: block; color: var(--zp-muted); font-size: 11px; font-weight: 800; letter-spacing: .02em; }
        .stat strong { display: block; margin: 13px 0 10px; font-size: clamp(18px, 3.5vw, 24px); line-height: 1; letter-spacing: -.03em; white-space: nowrap; }
        .stat small { display: block; min-height: 15px; color: var(--zp-muted); font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .chart-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; }
        .legend { display: flex; flex-wrap: wrap; gap: 7px 15px; min-height: 18px; color: var(--zp-muted); font-size: 11px; }
        .legend span { display: inline-flex; align-items: center; gap: 6px; }
        .legend i { width: 9px; height: 9px; border-radius: 3px; }
        .bare-toggle { display: inline-flex; align-items: center; gap: 8px; padding-bottom: 2px; color: var(--zp-muted); font-size: 11px; font-weight: 700; white-space: nowrap; cursor: pointer; }
        .bare-toggle input { position: absolute; opacity: 0; pointer-events: none; }
        .bare-toggle i { position: relative; width: 34px; height: 20px; border: 1px solid var(--zp-border); border-radius: 999px; background: rgba(148, 163, 184, .24); transition: .18s ease; }
        .bare-toggle i::after { content: ""; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: #9ca3af; transition: .18s ease; }
        .bare-toggle input:checked + i { background: color-mix(in srgb, var(--primary-color, #38bdf8) 40%, transparent); }
        .bare-toggle input:checked + i::after { left: 16px; background: var(--primary-color, #38bdf8); }
        .cheapest { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 13px; margin-top: 15px; padding: 14px 15px; border: 1px solid rgba(34, 197, 94, .48); border-radius: 16px; background: rgba(6, 78, 59, .18); }
        .cheapest-icon { width: 35px; height: 35px; border-radius: 12px; display: grid; place-items: center; color: #4ade80; background: rgba(34, 197, 94, .18); font-size: 20px; font-weight: 800; }
        .cheapest-copy { min-width: 0; }
        .cheapest-copy span { display: block; color: var(--zp-muted); font-size: 10px; font-weight: 800; letter-spacing: .04em; }
        .cheapest-copy strong { display: block; margin-top: 4px; font-size: 13px; }
        .cheapest-price { font-size: 16px; font-weight: 800; white-space: nowrap; }
        @media (max-width: 520px) {
          .stats { gap: 7px; }
          .stat { min-height: 104px; padding: 13px 11px; }
          .stat strong { font-size: 18px; }
          .stat small { font-size: 10px; }
          .chart-top { align-items: flex-start; }
          .cheapest { grid-template-columns: auto 1fr; }
          .cheapest-price { grid-column: 2; }
        }
      `;
    }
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
      this._config = normalizeSustainabilityConfig(config);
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
      // Follow the availability of the underlying forecast, not only the
      // sustainability score. This keeps this card on the same selected day
      // as the price card if tomorrow prices exist but a score is missing.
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

      this.shadowRoot.innerHTML = `
        <style>${BASE_STYLE}${this.sustainabilityStyle()}</style>
        <ha-card>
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
        .sustainability-icon { color: #67e8f9; background: rgba(34, 211, 238, .15); font-size: 17px; font-weight: 850; }
        .summary { text-align: right; }
        .summary strong { display: block; font-size: 22px; line-height: 1; }
        .summary span { display: block; margin-top: 5px; color: var(--zp-muted); font-size: 11px; }
        .sustainability-meta { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; }
        .sustainability-meta > span { padding-bottom: 7px; color: var(--zp-muted); font-size: 11px; }
      `;
    }
  }

  if (!customElements.get("zonneplan-price-card")) {
    customElements.define("zonneplan-price-card", ZonneplanPriceCard);
  }
  if (!customElements.get("zonneplan-sustainability-card")) {
    customElements.define("zonneplan-sustainability-card", ZonneplanSustainabilityCard);
  }

  window.customCards = window.customCards || [];
  if (!window.customCards.some((card) => card.type === "zonneplan-price-card")) {
    window.customCards.push({
      type: "zonneplan-price-card",
      name: "Zonneplan Stroomprijzen",
      description: "Kwartierprijzen van Zonneplan met Vandaag/Morgen-selectie."
    });
  }
  if (!window.customCards.some((card) => card.type === "zonneplan-sustainability-card")) {
    window.customCards.push({
      type: "zonneplan-sustainability-card",
      name: "Zonneplan Duurzaamheid",
      description: "Duurzaamheidsscore van de Zonneplan-forecast."
    });
  }

  console.info(`%c ZONNEPLAN ENERGY CARD %c v${VERSION} `, "color:#07131f;background:#22d3ee;font-weight:700;padding:3px 6px;border-radius:4px 0 0 4px", "color:#e5e7eb;background:#334155;font-weight:700;padding:3px 6px;border-radius:0 4px 4px 0");
})();