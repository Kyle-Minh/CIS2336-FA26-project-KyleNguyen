/**
 * config/settings.js
 * -----------------------------------------------------------------
 * Central place for server settings and Student Center business rules.
 * Change a value here and every file that uses it picks up the change.
 */

/**
 * Center hours by day of the week (0 = Sunday ... 6 = Saturday).
 * open/close use 24-hour time; null means closed all day.
 * These match CENTER_HOURS in frontend/js/main.js.
 */
const CENTER_HOURS = [
  null, // Sunday — closed
  { open: 7, close: 22 }, // Monday
  { open: 7, close: 22 }, // Tuesday
  { open: 7, close: 22 }, // Wednesday
  { open: 7, close: 22 }, // Thursday
  { open: 7, close: 18 }, // Friday
  { open: 9, close: 17 }  // Saturday
];

module.exports = {
  /** Port the server listens on (can be overridden with the PORT environment variable). */
  PORT: process.env.PORT || 3000,

  CENTER_HOURS,

  /** How far in advance a room can be booked. */
  MAX_DAYS_AHEAD: 30,

  /** Allowed booking lengths, in hours. */
  ALLOWED_DURATIONS: [1, 1.5, 2, 3],

  /** Start times are offered every 30 minutes. */
  TIME_STEP_HOURS: 0.5,

  /** Maximum length of the optional "purpose" text. */
  PURPOSE_MAX_LENGTH: 200
};
