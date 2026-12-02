/**
 * utils/respond.js
 * -----------------------------------------------------------------
 * Helpers for answering the client in the right format.
 *
 * The booking route is used two ways:
 *   1. By the browser's booking form (HTML form POST) -> we answer with
 *      a redirect to a confirmation/decline web page (Post/Redirect/Get).
 *   2. By API tools such as Thunder Client/Postman or fetch() sending
 *      JSON -> we answer with JSON and a proper HTTP status code.
 */

const bookingModel = require("../models/bookingModel");

/** True when the client sent JSON or asked for JSON instead of HTML. */
function wantsJson(req) {
  return Boolean(req.is("application/json")) || req.accepts(["html", "json"]) === "json";
}

/**
 * Sends a "booking declined" response.
 * @param {object} options
 * @param {number} options.status        HTTP status for JSON clients (400 invalid, 409 unavailable)
 * @param {Array}  options.reasons       [{ field, message }]
 * @param {object} options.request       the (safe) values the user submitted
 * @param {Array}  [options.alternatives] rooms that are free at the same time
 * @param {Array}  [options.freeTimes]    other free start times for the same room
 */
function sendDecline(req, res, { status, reasons, request, alternatives = [], freeTimes = [] }) {
  if (wantsJson(req)) {
    return res.status(status).json({
      success: false,
      status: "declined",
      errors: reasons,
      alternatives: alternatives.map((room) => ({ id: room.id, name: room.name })),
      freeStartTimes: freeTimes
    });
  }

  // Browser form: save the result, then redirect so the page can be
  // loaded with GET /bookings/:id (refreshing won't re-submit the form).
  const record = bookingModel.recordDeclined({ reasons, request, alternatives, freeTimes });
  return res.redirect(303, `/bookings/${record.id}`);
}

module.exports = { wantsJson, sendDecline };
