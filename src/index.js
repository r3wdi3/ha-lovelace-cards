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