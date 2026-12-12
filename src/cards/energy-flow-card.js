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