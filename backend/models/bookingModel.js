/**
 * models/bookingModel.js
 * -----------------------------------------------------------------
 * The "model" layer: everything about storing and searching bookings.
 * Controllers and middleware call these functions and never touch the
 * data file directly.
 *
 * Storage
 *   • Confirmed bookings are saved to data/bookings.json so they survive
 *     a server restart. (A real app would use a database here.)
 *   • Declined requests are only kept in memory, just long enough to
 *     show the "declined" page.
 *   • If bookings.json doesn't exist yet, a few sample bookings are
 *     created so the availability check has something to find.
 */

const fs = require("fs");
const path = require("path");
const { ROOMS, findRoom } = require("../data/rooms");
const { TIME_STEP_HOURS } = require("../config/settings");
const { toISODate, startOfToday, addDays, hoursForDate } = require("../utils/time");

const DATA_FILE = path.join(__dirname, "..", "data", "bookings.json");

/** Declined requests, kept in memory: id -> record. */
const declinedRequests = new Map();

/** Confirmed bookings (loaded from / saved to bookings.json). */
let bookings = loadBookings();

/* ---------------------------------------------------------------
   Loading & saving
   --------------------------------------------------------------- */

function loadBookings() {
  try {
    const text = fs.readFileSync(DATA_FILE, "utf8");
    const data = JSON.parse(text);
    if (Array.isArray(data)) return data;
    throw new Error("bookings.json does not contain an array");
  } catch (err) {
    if (err.code !== "ENOENT") {
      console.warn(`⚠️  Could not read bookings.json (${err.message}). Starting with sample data.`);
    }
    const samples = createSampleBookings();
    saveBookings(samples);
    return samples;
  }
}

function saveBookings(list = bookings) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2));
}

/** Creates a few bookings over the next open days so conflicts can be demonstrated. */
function createSampleBookings() {
  const pattern = [
    { roomId: "study-a", start: 10, end: 12 },
    { roomId: "collab-1", start: 13, end: 15 },
    { roomId: "media", start: 9, end: 11 },
    { roomId: "study-b", start: 15, end: 17 },
    { roomId: "collab-2", start: 11, end: 13 }
  ];

  const samples = [];
  let index = 0;

  for (let offset = 1; offset <= 14 && index < pattern.length; offset++) {
    const date = toISODate(addDays(startOfToday(), offset));
    const hours = hoursForDate(date);
    if (!hours) continue; // center closed that day

    const p = pattern[index];
    if (p.start >= hours.open && p.end <= hours.close) {
      samples.push({
        id: generateId("SL", samples),
        status: "confirmed",
        roomId: p.roomId,
        date,
        start: p.start,
        end: p.end,
        groupSize: 2,
        fullName: "Sample Booking",
        email: "sample@cougarnet.uh.edu",
        uhId: "0000000",
        purpose: "Sample data created when the server first started",
        createdAt: new Date().toISOString()
      });
    }
    index++;
  }
  return samples;
}

/* ---------------------------------------------------------------
   IDs
   --------------------------------------------------------------- */

/** Makes a unique id like "SL-48213" (confirmed) or "DR-10544" (declined). */
function generateId(prefix, existing = bookings) {
  let id;
  do {
    id = `${prefix}-${Math.floor(10000 + Math.random() * 90000)}`;
  } while (existing.some((b) => b.id === id) || declinedRequests.has(id));
  return id;
}

/* ---------------------------------------------------------------
   Queries
   --------------------------------------------------------------- */

/** Two time ranges overlap if one starts before the other ends. */
function overlaps(startA, endA, startB, endB) {
  return startA < endB && endA > startB;
}

/** Returns the existing booking that clashes with this time, or null. */
function findConflict(roomId, date, start, end) {
  return (
    bookings.find(
      (b) => b.roomId === roomId && b.date === date && overlaps(start, end, b.start, b.end)
    ) || null
  );
}

/** All confirmed bookings for one room on one date, earliest first. */
function getBookingsForRoom(roomId, date) {
  return bookings
    .filter((b) => b.roomId === roomId && b.date === date)
    .sort((a, b) => a.start - b.start);
}

/**
 * Other rooms that are free for the same time and big enough for the group.
 * Used to suggest alternatives when a room is already taken.
 */
function findAlternativeRooms(date, start, end, excludeRoomId, groupSize = 1) {
  return ROOMS.filter(
    (room) =>
      room.id !== excludeRoomId &&
      room.capacity >= groupSize &&
      !findConflict(room.id, date, start, end)
  );
}

/**
 * Start times (every 30 min) when a room is free for the given length
 * on the given date. Returns [] if the center is closed.
 */
function findFreeStartTimes(roomId, date, duration = 1) {
  const hours = hoursForDate(date);
  if (!hours) return [];

  const times = [];
  for (let t = hours.open; t + duration <= hours.close; t += TIME_STEP_HOURS) {
    if (!findConflict(roomId, date, t, t + duration)) times.push(t);
  }
  return times;
}

/** Finds a confirmed booking or a declined request by id. */
function findById(id) {
  const confirmed = bookings.find((b) => b.id === id);
  if (confirmed) return confirmed;
  return declinedRequests.get(id) || null;
}

/* ---------------------------------------------------------------
   Changes
   --------------------------------------------------------------- */

/** Saves a new confirmed booking and returns it (with its new id). */
function createBooking(details) {
  const booking = {
    id: generateId("SL"),
    status: "confirmed",
    ...details,
    createdAt: new Date().toISOString()
  };
  bookings.push(booking);
  saveBookings();
  return booking;
}

/** Remembers a declined request so its page can be shown with GET /bookings/:id. */
function recordDeclined({ reasons, request, alternatives = [], freeTimes = [] }) {
  const record = {
    id: generateId("DR"),
    status: "declined",
    reasons,
    request,
    alternatives,
    freeTimes,
    createdAt: new Date().toISOString()
  };
  declinedRequests.set(record.id, record);
  return record;
}

module.exports = {
  findRoom,
  findConflict,
  getBookingsForRoom,
  findAlternativeRooms,
  findFreeStartTimes,
  findById,
  createBooking,
  recordDeclined
};
