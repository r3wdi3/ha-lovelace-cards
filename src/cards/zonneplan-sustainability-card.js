import { registerCard } from "../components/card-registry.js";
import { DAY_EVENT } from "../constants/zonneplan.js";
import { BASE_STYLE } from "../styles/zonneplan-base-style.js";
import {
  dayKey,
  escapeHtml,
  forecastHasDay,
  formatDay,
  localeFor,
  minuteOfDay,
  normalizeSustainabilityConfig,
  sustainabilityPoints,
  tomorrowKey,
} from "../utils/zonneplan.js";

export class ZonneplanSustainabilityCard extends HTMLElement {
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

registerCard({
  type: "zonneplan-sustainability-card",
  element: ZonneplanSustainabilityCard,
  name: "Zonneplan Duurzaamheid",
  description: "Duurzaamheidsscore van de Zonneplan-forecast.",
});
