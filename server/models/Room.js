/**
 * models/Room.js — In-memory data store for rooms.
 *
 * Each room entry looks like:
 * {
 *   id: "ABC123",
 *   hostId: "socket-id",
 *   players: Map<socketId, { id, nickname, isHost }>,
 *   gameState: "waiting" | "playing" | "ended",
 *   createdAt: Date
 * }
 *
 * The rooms Map is the single source of truth for the process lifetime.
 * For persistence, swap this with a MongoDB/Redis adapter.
 */

/** @type {Map<string, Object>} */
const rooms = new Map();

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Get a room by its ID.
 * @param {string} roomId
 * @returns {Object|undefined}
 */
function getRoom(roomId) {
  return rooms.get(roomId);
}

/**
 * Create a new room and store it.
 * @param {string} roomId
 * @param {string} hostSocketId
 * @returns {Object} The newly created room
 */
function createRoom(roomId, hostSocketId) {
  const room = {
    id: roomId,
    hostId: hostSocketId,
    players: new Map(), // socketId → player object
    gameState: "waiting",
    createdAt: new Date(),
  };
  rooms.set(roomId, room);
  return room;
}

/**
 * Delete a room entirely.
 * @param {string} roomId
 */
function deleteRoom(roomId) {
  rooms.delete(roomId);
}

/**
 * Add a player to a room.
 * @param {string} roomId
 * @param {string} socketId
 * @param {string} nickname
 * @param {boolean} isHost
 * @returns {{ success: boolean, error?: string }}
 */
function addPlayer(roomId, socketId, nickname, isHost = false) {
  const room = rooms.get(roomId);
  if (!room) return { success: false, error: "Room not found." };

  // Prevent duplicate nicknames (case-insensitive)
  const nameTaken = [...room.players.values()].some(
    (p) => p.nickname.toLowerCase() === nickname.toLowerCase()
  );
  if (nameTaken) return { success: false, error: "Nickname already taken." };

  room.players.set(socketId, {
    id: socketId,
    nickname,
    isHost,
    role: null, // assigned when game starts
    joinedAt: new Date(),
  });

  return { success: true };
}

/**
 * Remove a player from a room. Returns the updated room (or null if deleted).
 * Transfers host if the departing player was host.
 * @param {string} roomId
 * @param {string} socketId
 * @returns {Object|null} Updated room, or null if the room was also deleted
 */
function removePlayer(roomId, socketId) {
  const room = rooms.get(roomId);
  if (!room) return null;

  room.players.delete(socketId);

  // If room is empty, clean it up
  if (room.players.size === 0) {
    rooms.delete(roomId);
    return null;
  }

  // Transfer host to the next oldest player
  if (room.hostId === socketId) {
    const nextPlayer = room.players.values().next().value;
    nextPlayer.isHost = true;
    room.hostId = nextPlayer.id;
  }

  return room;
}

/**
 * Get a serialisable array of players (safe to send to clients).
 * @param {string} roomId
 * @returns {Array}
 */
function getPlayers(roomId) {
  const room = rooms.get(roomId);
  if (!room) return [];
  return [...room.players.values()].map(({ id, nickname, isHost }) => ({
    id,
    nickname,
    isHost,
  }));
}

/**
 * Check whether a nickname is already taken in a room.
 */
function isNicknameTaken(roomId, nickname) {
  const room = rooms.get(roomId);
  if (!room) return false;
  return [...room.players.values()].some(
    (p) => p.nickname.toLowerCase() === nickname.toLowerCase()
  );
}

module.exports = {
  rooms,
  getRoom,
  createRoom,
  deleteRoom,
  addPlayer,
  removePlayer,
  getPlayers,
  isNicknameTaken,
};
