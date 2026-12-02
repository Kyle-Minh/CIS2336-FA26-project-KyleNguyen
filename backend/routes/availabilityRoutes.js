/**
 * routes/availabilityRoutes.js
 * -----------------------------------------------------------------
 * Mounted at /availability in app.js.
 *
 *   GET /availability?room=study-a&date=2026-12-08
 *     -> web page showing if the room is available that day
 */

const express = require("express");
const validateAvailabilityQuery = require("../middleware/validateAvailabilityQuery");
const availabilityController = require("../controllers/availabilityController");

const router = express.Router();

router.get("/", validateAvailabilityQuery({ requireTime: false }), availabilityController.showAvailabilityPage);

module.exports = router;
