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
