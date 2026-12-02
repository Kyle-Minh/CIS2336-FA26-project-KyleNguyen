/**
 * controllers/availabilityController.js
 * -----------------------------------------------------------------
 * Route handlers that report whether rooms are available.
 *
 *   GET /api/rooms         -> listRooms            (JSON)
 *   GET /api/availability  -> getAvailability      (JSON, used by booking.js)
 *   GET /availability      -> showAvailabilityPage (HTML page)
 *
 * The availability routes run validateAvailabilityQuery first, so the
 * clean query values are already in req.availabilityQuery.
 */

const bookingModel = require("../models/bookingModel");
const { ROOMS } = require("../data/rooms");
const { hoursForDate, formatHour } = require("../utils/time");
const availabilityView = require("../views/availabilityView");

/** GET /api/rooms — the 5 bookable rooms. */
function listRooms(req, res) {
  res.json({ success: true, rooms: ROOMS });
}

/**
 * GET /api/availability?room=study-a&date=2026-12-08&start=10&duration=2
 * Answers: is this room free for this time? If not, why, and what else is free?
 */
function getAvailability(req, res) {
  const { roomId, date, start, duration } = req.availabilityQuery;
  const end = start + duration;
  const room = bookingModel.findRoom(roomId);
  const hours = hoursForDate(date);
  const base = { success: true, room: { id: room.id, name: room.name, capacity: room.capacity }, date, start, end };

  if (!hours) {
    return res.json({ ...base, available: false, reason: "closed", message: "The Student Center is closed on this day." });
  }

  if (start < hours.open || end > hours.close) {
    return res.json({
      ...base,
      available: false,
      reason: "outside-hours",
      message: `That time is outside open hours (${formatHour(hours.open)} – ${formatHour(hours.close)}).`
    });
  }

  const conflict = bookingModel.findConflict(roomId, date, start, end);
  if (conflict) {
    const alternatives = bookingModel.findAlternativeRooms(date, start, end, roomId);
    return res.json({
      ...base,
      available: false,
      reason: "booked",
      message: `${room.name} is already booked from ${formatHour(conflict.start)} to ${formatHour(conflict.end)}.`,
      conflict: { start: conflict.start, end: conflict.end },
      alternatives: alternatives.map((r) => ({ id: r.id, name: r.name, capacity: r.capacity })),
      freeStartTimes: bookingModel.findFreeStartTimes(roomId, date, duration)
    });
  }

  res.json({ ...base, available: true, message: `${room.name} is available.` });
}

/** GET /availability?room=study-a&date=2026-12-08 — web page with the room's schedule. */
function showAvailabilityPage(req, res) {
  const { roomId, date } = req.availabilityQuery;
  const room = bookingModel.findRoom(roomId);

  res.send(
    availabilityView({
      room,
      date,
      booked: bookingModel.getBookingsForRoom(roomId, date),
      freeTimes: bookingModel.findFreeStartTimes(roomId, date, 1)
    })
  );
}

module.exports = { listRooms, getAvailability, showAvailabilityPage };
