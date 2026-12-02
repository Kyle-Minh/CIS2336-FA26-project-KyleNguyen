/**
 * middleware/errorHandlers.js
 * -----------------------------------------------------------------
 * The last two middleware functions in app.js.
 *
 * notFound     — runs when no route matched the URL (404).
 * errorHandler — Express calls this when any route calls next(err) or
 *                throws an error. It has FOUR parameters; that is how
 *                Express recognizes an error-handling middleware.
 */

const { wantsJson } = require("../utils/respond");
const errorView = require("../views/errorView");

function notFound(req, res) {
  if (wantsJson(req) || req.originalUrl.startsWith("/api/")) {
    return res.status(404).json({ success: false, error: `No route for ${req.method} ${req.originalUrl}` });
  }
  res.status(404).send(
    errorView({
      status: 404,
      title: "Page not found",
      messages: ["Sorry, we couldn't find that page. Check the address or use the menu above."]
    })
  );
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Bad JSON sent to the API (thrown by express.json())
  const status = err.type === "entity.parse.failed" ? 400 : err.status || 500;

  if (status >= 500) console.error("❌ Server error:", err); // full details for real bugs
  else console.warn(`⚠️  ${status} ${req.method} ${req.originalUrl}: ${err.message}`);
  const message = status === 400 ? "The request body could not be read. Check that it is valid JSON." : "Something went wrong on our side. Please try again.";

  if (wantsJson(req) || req.originalUrl.startsWith("/api/")) {
    return res.status(status).json({ success: false, error: message });
  }
  res.status(status).send(errorView({ status, title: status === 400 ? "Bad request" : "Server error", messages: [message] }));
}

module.exports = { notFound, errorHandler };
