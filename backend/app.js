/**
 * app.js — entry point of the UH Sugar Land Student Center server
 * -----------------------------------------------------------------
 * Start it from the backend folder with:
 *   npm start      (normal)
 *   npm run dev    (restarts automatically when you save a file)
 * Then open http://localhost:3000
 *
 * Request flow:
 *   request -> logger -> body parsers -> static files (frontend/)
 *           -> routes (/bookings, /availability, /api)
 *           -> 404 handler -> error handler
 */

const path = require("path");
const express = require("express");

const { PORT } = require("./config/settings");
const logger = require("./middleware/logger");
const { notFound, errorHandler } = require("./middleware/errorHandlers");
const bookingRoutes = require("./routes/bookingRoutes");
const availabilityRoutes = require("./routes/availabilityRoutes");
const apiRoutes = require("./routes/apiRoutes");

const app = express();
const FRONTEND_DIR = path.join(__dirname, "..", "frontend");

/* ---------- 1. Middleware that runs on every request ---------- */

app.use(logger);                                   // log each request in the terminal
app.use(express.urlencoded({ extended: false }));  // parse HTML form data -> req.body
app.use(express.json());                           // parse JSON bodies -> req.body

/* ---------- 2. Front-end files (HTML, CSS, JS) ---------- */

// Serves frontend/index.html at "/", frontend/booking.html at "/booking.html", etc.
app.use(express.static(FRONTEND_DIR));

/* ---------- 3. Routes ---------- */

app.use("/bookings", bookingRoutes);         // POST form data, GET confirmation/decline page
app.use("/availability", availabilityRoutes); // GET room availability page
app.use("/api", apiRoutes);                   // JSON API used by frontend/js/booking.js

/* ---------- 4. Errors (must come last) ---------- */

app.use(notFound);     // no route matched -> 404 page
app.use(errorHandler); // any error -> 400/500 page or JSON

/* ---------- 5. Start the server ---------- */

// Only listen when this file is run directly (not when it's imported by a test)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🐾 UH Sugar Land Student Center server running at http://localhost:${PORT}`);
    console.log(`   Booking form: http://localhost:${PORT}/booking.html`);
    console.log("   Press Ctrl+C to stop.");
  });
}

module.exports = app;
