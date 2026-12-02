/**
 * middleware/validateBooking.js
 * -----------------------------------------------------------------
 * Server-side validation for the room booking form (POST /bookings).
 *
 * The browser already validates the form, but a server must NEVER trust
 * the client: someone could turn off JavaScript or send a request with
 * an API tool. So every rule is checked again here.
 *
 * If everything is valid:
 *   • the cleaned-up values are saved on req.booking
 *   • next() passes control to the availability check
 * Otherwise the request is declined with a list of errors (HTTP 400).
 */

const { findRoom } = require("../data/rooms");
const { MAX_DAYS_AHEAD, ALLOWED_DURATIONS, PURPOSE_MAX_LENGTH, TIME_STEP_HOURS } = require("../config/settings");
const {
  parseISODate,
  startOfToday,
  addDays,
  hoursForDate,
  formatHour,
  currentDecimalHour,
  toISODate
} = require("../utils/time");
const { sendDecline } = require("../utils/respond");

const NAME_PATTERN = /^[A-Za-z][A-Za-z .'-]*$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UH_EMAIL_PATTERN = /@(cougarnet\.)?uh\.edu$/i;
const UH_ID_PATTERN = /^\d{7}$/;
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Turns any value into a trimmed string ("" for missing values). */
function text(value) {
  return typeof value === "string" ? value.trim() : value == null ? "" : String(value).trim();
}

function validateBooking(req, res, next) {
  const body = req.body || {};
  const errors = [];
  const addError = (field, message) => errors.push({ field, message });

  // 1. Read and clean every field
  const fullName = text(body.fullName);
  const email = text(body.email).toLowerCase();
  const uhId = text(body.uhId);
  const roomId = text(body.room);
  const date = text(body.date);
  const startText = text(body.startTime);
  const durationText = text(body.duration);
  const groupText = text(body.groupSize);
  const purpose = text(body.purpose);
  const agreed = ["yes", "on", "true"].includes(text(body.agree).toLowerCase()) || body.agree === true;

  const start = Number(startText);
  const duration = Number(durationText);
  const groupSize = Number(groupText);
  const room = findRoom(roomId);

  // 2. Personal information
  if (!fullName) addError("fullName", "Full name is required.");
  else if (fullName.length < 2 || fullName.length > 60) addError("fullName", "Name must be 2–60 characters.");
  else if (!NAME_PATTERN.test(fullName)) addError("fullName", "Name can only contain letters, spaces, apostrophes and hyphens.");
  else if (!fullName.includes(" ")) addError("fullName", "Please enter your first and last name.");

  if (!email) addError("email", "UH email is required.");
  else if (!EMAIL_PATTERN.test(email)) addError("email", "Email address is not valid.");
  else if (!UH_EMAIL_PATTERN.test(email)) addError("email", "Email must end in @cougarnet.uh.edu or @uh.edu.");

  if (!uhId) addError("uhId", "UH ID is required.");
  else if (!UH_ID_PATTERN.test(uhId)) addError("uhId", "UH ID must be exactly 7 digits.");

  // 3. Room
  if (!roomId) addError("room", "Please choose a room.");
  else if (!room) addError("room", `"${roomId}" is not one of our 5 rooms.`);

  // 4. Date
  const dateObj = parseISODate(date);
  const hours = dateObj ? hoursForDate(date) : null;
  if (!date) addError("date", "Date is required.");
  else if (!dateObj) addError("date", "Date must be a real date in YYYY-MM-DD format.");
  else if (dateObj < startOfToday()) addError("date", "The date cannot be in the past.");
  else if (dateObj > addDays(startOfToday(), MAX_DAYS_AHEAD)) addError("date", `Rooms can be booked up to ${MAX_DAYS_AHEAD} days in advance.`);
  else if (!hours) addError("date", `The Student Center is closed on ${DAY_NAMES[dateObj.getDay()]}s.`);

  // 5. Start time and length (only checkable once the date is valid)
  if (!startText) addError("startTime", "Start time is required.");
  else if (!Number.isFinite(start) || start % TIME_STEP_HOURS !== 0) addError("startTime", "Start time must be on the hour or half hour.");
  else if (hours && (start < hours.open || start >= hours.close)) {
    addError("startTime", `Start time must be between ${formatHour(hours.open)} and ${formatHour(hours.close - 1)}.`);
  } else if (date === toISODate(new Date()) && start <= currentDecimalHour()) {
    addError("startTime", "That start time has already passed today.");
  }

  if (!durationText) addError("duration", "Booking length is required.");
  else if (!ALLOWED_DURATIONS.includes(duration)) addError("duration", `Length must be one of: ${ALLOWED_DURATIONS.join(", ")} hours.`);
  else if (hours && Number.isFinite(start) && start + duration > hours.close) {
    addError("duration", `The booking would end after closing time (${formatHour(hours.close)}).`);
  }

  // 6. Group size (depends on the room's capacity)
  if (!groupText) addError("groupSize", "Group size is required.");
  else if (!Number.isInteger(groupSize) || groupSize < 1) addError("groupSize", "Group size must be a whole number of at least 1.");
  else if (room && groupSize > room.capacity) addError("groupSize", `${room.name} holds up to ${room.capacity} people.`);

  // 7. Optional purpose + policy checkbox
  if (purpose.length > PURPOSE_MAX_LENGTH) addError("purpose", `Purpose must be ${PURPOSE_MAX_LENGTH} characters or fewer.`);
  if (!agreed) addError("agree", "You must agree to the booking policies.");

  // Values we can safely show back to the user on the decline page
  const submitted = { fullName, email, roomId, roomName: room ? room.name : roomId, date, start, duration, groupSize };

  if (errors.length > 0) {
    return sendDecline(req, res, { status: 400, reasons: errors, request: submitted });
  }

  // 8. All good — attach the clean data for the next middleware/controller
  req.booking = {
    fullName,
    email,
    uhId,
    roomId,
    date,
    start,
    end: start + duration,
    groupSize,
    purpose
  };
  next();
}

module.exports = validateBooking;
