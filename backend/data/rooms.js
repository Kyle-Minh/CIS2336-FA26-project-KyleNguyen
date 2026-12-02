/**
 * data/rooms.js
 * -----------------------------------------------------------------
 * The 5 bookable rooms in the Student Center.
 * The ids must match the <option> values created by frontend/js/booking.js.
 */

const ROOMS = [
  { id: "study-a", name: "Study Room A", capacity: 4, features: "Whiteboard · Wall display" },
  { id: "study-b", name: "Study Room B", capacity: 4, features: "Whiteboard · Quiet zone" },
  { id: "collab-1", name: "Collaboration Room 1", capacity: 8, features: "75\" display · Video calls" },
  { id: "collab-2", name: "Collaboration Room 2", capacity: 8, features: "Writable walls · Video calls" },
  { id: "media", name: "Media & Presentation Room", capacity: 12, features: "Projector · Mic · Recording kit" }
];

/** Returns the room with the given id, or undefined if it doesn't exist. */
function findRoom(id) {
  return ROOMS.find((room) => room.id === id);
}

module.exports = { ROOMS, findRoom };
