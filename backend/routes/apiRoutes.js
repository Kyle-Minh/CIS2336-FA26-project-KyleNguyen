/**
 * routes/apiRoutes.js
 * -----------------------------------------------------------------
 * JSON API, mounted at /api in app.js.
 *
 *   GET /api/rooms
 *   GET /api/availability?room=study-a&date=2026-12-08&start=10&duration=2
 *
 * (Bookings can also be created as JSON with POST /bookings — see bookingRoutes.js.)
 */

const express = require("express");
const validateAvailabilityQuery = require("../middleware/validateAvailabilityQuery");
const availabilityController = require("../controllers/availabilityController");

const router = express.Router();

router.get("/rooms", availabilityController.listRooms);
router.get("/availability", validateAvailabilityQuery({ requireTime: true }), availabilityController.getAvailability);

module.exports = router;
