/**
 * views/availabilityView.js
 * -----------------------------------------------------------------
 * Page shown by GET /availability?room=...&date=...
 * Shows whether a room is available on a date: its booked times and
 * its free start times, plus a small form to check another room/date.
 */

const layout = require("./layout");
const escapeHtml = require("../utils/escapeHtml");
const { ROOMS } = require("../data/rooms");
const { formatHour, prettyDate, hoursForDate } = require("../utils/time");

/**
 * @param {object} data
 * @param {object} data.room       the room object
 * @param {string} data.date       "YYYY-MM-DD"
 * @param {Array}  data.booked     bookings for that room/date
 * @param {Array}  data.freeTimes  free 1-hour start times
 */
function availabilityView({ room, date, booked, freeTimes }) {
  const hours = hoursForDate(date);

  const roomOptions = ROOMS.map(
    (r) => `<option value="${escapeHtml(r.id)}" ${r.id === room.id ? "selected" : ""}>${escapeHtml(r.name)}</option>`
  ).join("");

  let status;
  if (!hours) {
    status = `<div class="availability is-unavailable">✗ The Student Center is closed on ${escapeHtml(prettyDate(date))}.</div>`;
  } else if (freeTimes.length === 0) {
    status = `<div class="availability is-unavailable">✗ ${escapeHtml(room.name)} is fully booked on ${escapeHtml(prettyDate(date))}.</div>`;
  } else {
    status = `<div class="availability is-available">✓ ${escapeHtml(room.name)} is available on ${escapeHtml(prettyDate(date))} (open ${formatHour(hours.open)} – ${formatHour(hours.close)}).</div>`;
  }

  const bookedRows = booked.length
    ? booked.map((b) => `<tr><td>${formatHour(b.start)} – ${formatHour(b.end)}</td><td>Booked</td></tr>`).join("")
    : `<tr><td colspan="2">No bookings yet for this day.</td></tr>`;

  const content = `
        <form class="filters" action="availability" method="GET" style="grid-template-columns:1fr 1fr auto">
          <div class="form-group">
            <label for="room">Room</label>
            <select id="room" name="room">${roomOptions}</select>
          </div>
          <div class="form-group">
            <label for="date">Date</label>
            <input type="date" id="date" name="date" value="${escapeHtml(date)}">
          </div>
          <button type="submit" class="btn btn--primary">Check</button>
        </form>

        ${status}

        <h2 class="mt-5" style="font-size:1.3rem">Booked times</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th scope="col">Time</th><th scope="col">Status</th></tr></thead>
            <tbody>${bookedRows}</tbody>
          </table>
        </div>

        ${freeTimes.length
          ? `<h2 class="mt-5" style="font-size:1.3rem">Free 1-hour start times</h2>
             <p>${freeTimes.map((t) => formatHour(t)).join(" · ")}</p>`
          : ""}

        <div class="form-actions mt-4">
          <a class="btn btn--primary" href="booking.html">Book a Room</a>
        </div>`;

  return layout({
    title: "Room Availability",
    subtitle: `${room.name} · up to ${room.capacity} people`,
    content
  });
}

module.exports = availabilityView;
