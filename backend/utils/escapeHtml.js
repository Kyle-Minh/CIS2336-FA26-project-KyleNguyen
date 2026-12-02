/**
 * utils/escapeHtml.js
 * -----------------------------------------------------------------
 * Makes user-provided text safe to place inside HTML.
 * Without this, someone could type <script>...</script> into the booking
 * form and it would run on the confirmation page (an XSS attack).
 * Every view uses this for any value that came from the user.
 */

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

module.exports = escapeHtml;
