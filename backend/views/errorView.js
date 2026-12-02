/**
 * views/errorView.js
 * -----------------------------------------------------------------
 * Generic error page (404 Not Found, 400 Bad Request, 500 Server Error).
 */

const layout = require("./layout");
const escapeHtml = require("../utils/escapeHtml");

function errorView({ status, title, messages = [] }) {
  const content = `
        <div class="alert alert--error" role="alert">
          <h2>Error ${Number(status)}: ${escapeHtml(title)}</h2>
          <ul>${messages.map((m) => `<li>${escapeHtml(m)}</li>`).join("")}</ul>
        </div>
        <div class="form-actions">
          <a class="btn btn--primary" href="index.html">Back to Home</a>
          <a class="btn btn--outline" href="booking.html">Book a Room</a>
        </div>`;

  return layout({ title, content });
}

module.exports = errorView;
