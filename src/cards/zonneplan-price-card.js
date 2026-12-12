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