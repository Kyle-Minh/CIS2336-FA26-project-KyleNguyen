/**
 * routes/bookingRoutes.js
 * -----------------------------------------------------------------
 * Mounted at /bookings in app.js.
 *
 *   POST /bookings      validateBooking -> checkAvailability -> createBooking
 *   GET  /bookings/:id  showBookingResult (confirmation or decline page)
 *
 * Middleware runs left to right. If validateBooking finds an error it
 * responds right away and the later functions never run.
 */

const express = require("express");
const validateBooking = require("../middleware/validateBooking");
const checkAvailability = require("../middleware/checkAvailability");
const bookingController = require("../controllers/bookingController");

const router = express.Router();

router.post("/", validateBooking, checkAvailability, bookingController.createBooking);
router.get("/:id", bookingController.showBookingResult);

module.exports = router;
