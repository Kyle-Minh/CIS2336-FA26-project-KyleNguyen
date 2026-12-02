/**
 * utils/time.js
 * -----------------------------------------------------------------
 * Small date/time helpers shared by the model, middleware and views.
 *
 * Times are stored as decimal hours: 9.5 means 9:30 AM, 13 means 1:00 PM.
 * Dates are stored as "YYYY-MM-DD" strings in the server's local time.
 */

const { CENTER_HOURS } = require("../config/settings");

/** 13.5 -> "1:30 PM" */
function formatHour(hour) {
  const h = Math.floor(hour);
  const minutes = Math.round((hour - h) * 60);
  const suffix = h >= 12 ? "PM" : "AM";
  const displayHour = h % 12 === 0 ? 12 : h % 12;
  return `${displayHour}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

/** Date -> "YYYY-MM-DD" (local time, not UTC). */
function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * "YYYY-MM-DD" -> Date at local midnight.
 * Returns null if the text is not a real calendar date (e.g. "2026-02-31").
 */
function parseISODate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  // new Date() "rolls over" invalid dates (Feb 31 -> Mar 3), so double-check
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return date;
}

/** Today's date at local midnight. */
function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function addDays(date, days) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

/** "2026-12-04" -> "Fri, Dec 4, 2026" */
function prettyDate(value) {
  const date = parseISODate(value);
  if (!date) return value;
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

/** Open hours for a "YYYY-MM-DD" date, or null if the center is closed that day. */
function hoursForDate(value) {
  const date = parseISODate(value);
  return date ? CENTER_HOURS[date.getDay()] : null;
}

/** Current time of day as decimal hours, e.g. 14:45 -> 14.75 */
function currentDecimalHour() {
  const now = new Date();
  return now.getHours() + now.getMinutes() / 60;
}

module.exports = {
  formatHour,
  toISODate,
  parseISODate,
  startOfToday,
  addDays,
  prettyDate,
  hoursForDate,
  currentDecimalHour
};
