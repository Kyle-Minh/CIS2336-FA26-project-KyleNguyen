/**
 * middleware/logger.js
 * -----------------------------------------------------------------
 * Custom middleware that prints every request to the terminal, e.g.
 *   POST /bookings → 303 (12 ms)
 * Useful for seeing what the browser is doing while you develop.
 */

function logger(req, res, next) {
  const startedAt = Date.now();

  // "finish" fires after the response has been sent
  res.on("finish", () => {
    const ms = Date.now() - startedAt;
    console.log(`${req.method} ${req.originalUrl} → ${res.statusCode} (${ms} ms)`);
  });

  next(); // pass control to the next middleware / route
}

module.exports = logger;
