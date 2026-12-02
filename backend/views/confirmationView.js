/**
 * views/confirmationView.js
 * -----------------------------------------------------------------
 * Page shown by GET /bookings/:id when the booking was CONFIRMED.
 */

const layout = require("./layout");
const escapeHtml = require("../utils/escapeHtml");
const { findRoom } = require("../data/rooms");
const { formatHour, prettyDate } = require("../utils/time");

function confirmationView(booking) {
  const room = findRoom(booking.roomId);

  const content = `
        <div class="alert alert--success" role="status">
          <h2>✓ Your room is booked!</h2>
          <p>Please save your confirmation number. A copy of these details would be sent to
             <strong>${escapeHtml(booking.email)}</strong>.</p>
          <dl>
            <dt>Confirmation #</dt><dd>${escapeHtml(booking.id)}</dd>
            <dt>Name</dt><dd>${escapeHtml(booking.fullName)}</dd>
            <dt>Room</dt><dd>${escapeHtml(room ? room.name : booking.roomId)}</dd>
            <dt>Date</dt><dd>${escapeHtml(prettyDate(booking.date))}</dd>
            <dt>Time</dt><dd>${formatHour(booking.start)} – ${formatHour(booking.end)}</dd>
            <dt>Group size</dt><dd>${Number(booking.groupSize)}</dd>
            ${booking.purpose ? `<dt>Purpose</dt><dd>${escapeHtml(booking.purpose)}</dd>` : ""}
          </dl>
        </div>

        <div class="sidebar-box">
          <h2 style="font-size:1.1rem">Before you arrive</h2>
          <ul class="feature-list">
            <li>Check in at the front desk with your Cougar Card.</li>
            <li>Rooms are held for 15 minutes after your start time.</li>
            <li>Please leave the room clean for the next group.</li>
          </ul>
        </div>

        <div class="form-actions mt-4">
          <a class="btn btn--primary" href="booking.html">Book Another Room</a>
          <a class="btn btn--outline" href="availability?room=${encodeURIComponent(booking.roomId)}&amp;date=${encodeURIComponent(booking.date)}">View Room Schedule</a>
          <a class="btn btn--outline" href="index.html">Back to Home</a>
        </div>`;

  return layout({
    title: "Booking Confirmed",
    subtitle: "Your room reservation is confirmed.",
    content
  });
}

module.exports = confirmationView;
