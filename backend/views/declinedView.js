/**
 * views/declinedView.js
 * -----------------------------------------------------------------
 * Page shown by GET /bookings/:id when the booking was DECLINED,
 * either because the form had invalid data or the room was taken.
 */

const layout = require("./layout");
const escapeHtml = require("../utils/escapeHtml");
const { formatHour, prettyDate } = require("../utils/time");

const FIELD_LABELS = {
  fullName: "Full name",
  email: "UH email",
  uhId: "UH ID",
  room: "Room",
  date: "Date",
  startTime: "Start time",
  duration: "Length",
  groupSize: "Group size",
  purpose: "Purpose",
  agree: "Booking policies"
};

function declinedView(record) {
  const { reasons, request, alternatives, freeTimes } = record;
  const roomTaken = alternatives.length > 0 || freeTimes.length > 0 || reasons.some((r) => r.message.includes("already booked"));

  const reasonItems = reasons
    .map((r) => `<li><strong>${escapeHtml(FIELD_LABELS[r.field] || r.field)}:</strong> ${escapeHtml(r.message)}</li>`)
    .join("");

  const requestSummary =
    request && request.roomName
      ? `<p>Your request: <strong>${escapeHtml(request.roomName)}</strong>
           ${request.date ? `on ${escapeHtml(prettyDate(request.date))}` : ""}
           ${Number.isFinite(request.start) && Number.isFinite(request.duration) && request.duration > 0
             ? `from ${formatHour(request.start)} to ${formatHour(request.start + request.duration)}`
             : ""}</p>`
      : "";

  const alternativesHtml = alternatives.length
    ? `<div class="sidebar-box">
          <h2 style="font-size:1.1rem">Rooms free at the same time</h2>
          <ul class="feature-list">
            ${alternatives.map((room) => `<li>${escapeHtml(room.name)} (up to ${room.capacity} people)</li>`).join("")}
          </ul>
        </div>`
    : "";

  const freeTimesHtml = freeTimes.length
    ? `<div class="sidebar-box">
          <h2 style="font-size:1.1rem">Other free start times for ${escapeHtml(request.roomName)}</h2>
          <p>${freeTimes.map((t) => formatHour(t)).join(" · ")}</p>
        </div>`
    : "";

  const content = `
        <div class="alert alert--error" role="alert">
          <h2>✗ ${roomTaken ? "This room is not available" : "We couldn't complete your booking"}</h2>
          ${requestSummary}
          <ul>${reasonItems}</ul>
        </div>
        ${alternativesHtml}
        ${freeTimesHtml}
        <div class="form-actions mt-4">
          <a class="btn btn--primary" href="booking.html">Try Again</a>
          ${request && request.roomId && request.date
            ? `<a class="btn btn--outline" href="availability?room=${encodeURIComponent(request.roomId)}&amp;date=${encodeURIComponent(request.date)}">Check Room Availability</a>`
            : ""}
        </div>`;

  return layout({
    title: "Booking Declined",
    subtitle: "Your booking request could not be completed.",
    content
  });
}

module.exports = declinedView;
