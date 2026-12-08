export const BASE_STYLE = `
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
