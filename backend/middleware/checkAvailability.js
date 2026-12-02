/**
 * middleware/checkAvailability.js
 * -----------------------------------------------------------------
 * Runs AFTER validateBooking on POST /bookings.
 * Checks that the chosen room is not already booked at that time.
 *
 *   • Room is free   -> next() continues to the controller, which saves it
 *   • Room is taken  -> the request is declined (HTTP 409 Conflict) with
 *                       suggestions: other free rooms at the same time and
 *                       other free start times for the same room.
 */

const bookingModel = require("../models/bookingModel");
const { formatHour } = require("../utils/time");
const { sendDecline } = require("../utils/respond");

function checkAvailability(req, res, next) {
  const { roomId, date, start, end, groupSize, fullName, email } = req.booking;
  const conflict = bookingModel.findConflict(roomId, date, start, end);

  if (!conflict) return next(); // room is available 🎉

  const room = bookingModel.findRoom(roomId);
  const alternatives = bookingModel.findAlternativeRooms(date, start, end, roomId, groupSize);
  const freeTimes = bookingModel.findFreeStartTimes(roomId, date, end - start);

  return sendDecline(req, res, {
    status: 409,
    reasons: [
      {
        field: "room",
        message: `${room.name} is already booked from ${formatHour(conflict.start)} to ${formatHour(conflict.end)} on that date.`
      }
    ],
    request: { fullName, email, roomId, roomName: room.name, date, start, duration: end - start, groupSize },
    alternatives,
    freeTimes
  });
}

module.exports = checkAvailability;
