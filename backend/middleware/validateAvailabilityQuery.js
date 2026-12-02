/**
 * middleware/validateAvailabilityQuery.js
 * -----------------------------------------------------------------
 * Checks the query string for the availability routes, e.g.
 *   GET /api/availability?room=study-a&date=2026-12-08&start=10&duration=2
 *   GET /availability?room=study-a&date=2026-12-08
 *
 * Saves the cleaned values on req.availabilityQuery, or responds with
 * HTTP 400 and a list of errors.
 *
 * options.requireTime = true  -> start and duration are required (JSON API)
 * options.requireTime = false -> only room and date are required (web page)
 */

const { findRoom } = require("../data/rooms");
const { ALLOWED_DURATIONS } = require("../config/settings");
const { parseISODate, toISODate } = require("../utils/time");
const { wantsJson } = require("../utils/respond");
const errorView = require("../views/errorView");

function validateAvailabilityQuery({ requireTime }) {
  return function (req, res, next) {
    const errors = [];
    const roomId = String(req.query.room || "").trim();
    const date = String(req.query.date || toISODate(new Date())).trim(); // defaults to today
    const start = Number(req.query.start);
    const duration = Number(req.query.duration || 1);

    if (!roomId) errors.push({ field: "room", message: "The 'room' query parameter is required." });
    else if (!findRoom(roomId)) errors.push({ field: "room", message: `Unknown room "${roomId}".` });

    if (!parseISODate(date)) errors.push({ field: "date", message: "The 'date' must be a real date in YYYY-MM-DD format." });

    if (requireTime) {
      if (req.query.start === undefined || !Number.isFinite(start)) {
        errors.push({ field: "start", message: "The 'start' query parameter is required (decimal hours, e.g. 13.5 for 1:30 PM)." });
      }
      if (!ALLOWED_DURATIONS.includes(duration)) {
        errors.push({ field: "duration", message: `The 'duration' must be one of: ${ALLOWED_DURATIONS.join(", ")}.` });
      }
    }

    if (errors.length > 0) {
      if (requireTime || wantsJson(req)) return res.status(400).json({ success: false, errors });
      return res.status(400).send(errorView({ status: 400, title: "Invalid availability request", messages: errors.map((e) => e.message) }));
    }

    req.availabilityQuery = { roomId, date, start, duration };
    next();
  };
}

module.exports = validateAvailabilityQuery;
