/**
 * controllers/bookingController.js
 * -----------------------------------------------------------------
 * Route handlers for room bookings.
 *
 *   POST /bookings      -> createBooking       (after validation + availability middleware)
 *   GET  /bookings/:id  -> showBookingResult   (confirmation or decline page)
 */

const bookingModel = require("../models/bookingModel");
const { wantsJson } = require("../utils/respond");
const confirmationView = require("../views/confirmationView");
const declinedView = require("../views/declinedView");
const errorView = require("../views/errorView");

/**
 * POST /bookings
 * By the time this runs, validateBooking and checkAvailability have
 * already approved the request, and the clean data is in req.booking.
 */
function createBooking(req, res) {
  const booking = bookingModel.createBooking(req.booking);
  console.log(`✅ Booking ${booking.id}: ${booking.roomId} on ${booking.date} (${booking.start}–${booking.end})`);

  if (wantsJson(req)) {
    // 201 Created + the new booking (without the student's UH ID)
    const { uhId, ...publicDetails } = booking;
    return res.status(201).json({
      success: true,
      status: "confirmed",
      booking: publicDetails,
      confirmationPage: `/bookings/${booking.id}`
    });
  }

  // Post/Redirect/Get: send the browser to the confirmation page.
  // 303 tells the browser to load the next page with GET, so refreshing
  // the confirmation page will not submit the booking a second time.
  res.redirect(303, `/bookings/${booking.id}`);
}

/**
 * GET /bookings/:id
 * Shows the confirmation page (booking saved) or the decline page
 * (booking refused) for the given id.
 */
function showBookingResult(req, res) {
  const record = bookingModel.findById(req.params.id);

  if (!record) {
    return res.status(404).send(
      errorView({
        status: 404,
        title: "Booking not found",
        messages: [`We couldn't find a booking with the number "${req.params.id}".`]
      })
    );
  }

  if (record.status === "confirmed") {
    return res.send(confirmationView(record));
  }
  return res.send(declinedView(record));
}

module.exports = { createBooking, showBookingResult };
