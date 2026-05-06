/**
 * services/roomService.js — Orchestrates room creation, joining, and game flow.
 * Controllers and socket handlers call these functions; they never touch
 * the data layer directly.
 */

const { v4: uuidv4 } = require("uuid");
const RoomModel = require("../models/Room");
const { assignRoles, summarizeAssignments } = require("./roleService");

// ─── Room ID generation ───────────────────────────────────────────────────────

/**
 * Generate a human-friendly 6-character uppercase room code.
 * Avoids visually ambiguous characters (0, O, I, 1).
 */
function generateRoomId() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let id = "";
  for (let i = 0; i < 6; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  // Extremely unlikely collision guard
  return RoomModel.getRoom(id) ? generateRoomId() : id;
}

// ─── Create ───────────────────────────────────────────────────────────────────

/**
 * Create a new room and add the creator as host.
 * @param {string} socketId
 * @param {string} nickname
 * @returns {{ success: boolean, roomId?: string, error?: string }}
 */
function createRoom(socketId, nickname) {
  if (!nickname || nickname.trim().length < 2) {
    return { success: false, error: "Nickname must be at least 2 characters." };
  }
  const roomId = generateRoomId();
  RoomModel.createRoom(roomId, socketId);
  RoomModel.addPlayer(roomId, socketId, nickname.trim(), true);
  return { success: true, roomId };
}

// ─── Join ─────────────────────────────────────────────────────────────────────

/**
 * Add an existing socket to an existing room.
 * @param {string} roomId
 * @param {string} socketId
 * @param {string} nickname
 * @returns {{ success: boolean, error?: string }}
 */
function joinRoom(roomId, socketId, nickname) {
  if (!nickname || nickname.trim().length < 2) {
    return { success: false, error: "Nickname must be at least 2 characters." };
  }
  const room = RoomModel.getRoom(roomId);
  if (!room) return { success: false, error: "Room not found." };
  if (room.gameState === "playing") {
    return { success: false, error: "Game already in progress." };
  }
  return RoomModel.addPlayer(roomId, socketId, nickname.trim(), false);
}

// ─── Leave / disconnect ────────────────────────────────────────────────────────

/**
 * Remove a player from their room. Returns the updated player list,
 * or null if the room no longer exists.
 * @param {string} roomId
 * @param {string} socketId
 * @returns {{ players: Array, newHostId: string|null }|null}
 */
function leaveRoom(roomId, socketId) {
  const updatedRoom = RoomModel.removePlayer(roomId, socketId);
  if (!updatedRoom) return null;
  return {
    players: RoomModel.getPlayers(roomId),
    newHostId: updatedRoom.hostId,
  };
}

// ─── Start game ───────────────────────────────────────────────────────────────

/**
 * Validate start conditions, assign roles, update game state.
 * Returns per-player role assignments for private delivery.
 *
 * @param {string} roomId
 * @param {string} requestingSocketId - Must be the host
 * @returns {{ success: boolean, assignments?: Map<string,Object>, error?: string }}
 */
function startGame(roomId, requestingSocketId) {
  const room = RoomModel.getRoom(roomId);
  if (!room) return { success: false, error: "Room not found." };
  if (room.hostId !== requestingSocketId) {
    return { success: false, error: "Only the host can start the game." };
  }
  if (room.gameState === "playing") {
    return { success: false, error: "Game is already in progress." };
  }

  const playerList = [...room.players.values()];
  if (playerList.length < 3) {
    return { success: false, error: "Need at least 3 players to start." };
  }

  // Assign roles and persist them onto the player objects
  const assignments = assignRoles(playerList);
  for (const [socketId, role] of assignments) {
    const player = room.players.get(socketId);
    if (player) player.role = role;
  }

  room.gameState = "playing";

  console.log(
    `[Room ${roomId}] Game started with ${playerList.length} players.`,
    summarizeAssignments(assignments)
  );

  return { success: true, assignments };
}

// ─── Reset game ───────────────────────────────────────────────────────────────

/**
 * Reset a room back to the waiting state (clears roles).
 * @param {string} roomId
 * @param {string} requestingSocketId
 * @returns {{ success: boolean, error?: string }}
 */
function resetGame(roomId, requestingSocketId) {
  const room = RoomModel.getRoom(roomId);
  if (!room) return { success: false, error: "Room not found." };
  if (room.hostId !== requestingSocketId) {
    return { success: false, error: "Only the host can reset the game." };
  }

  room.gameState = "waiting";
  for (const player of room.players.values()) {
    player.role = null;
  }

  return { success: true };
}

// ─── Utilities ────────────────────────────────────────────────────────────────

/**
 * Find which room a socket is currently in (O(n) scan — fine for MVP).
 * @param {string} socketId
 * @returns {string|null} roomId or null
 */
function findRoomBySocket(socketId) {
  for (const [roomId, room] of require("../models/Room").rooms) {
    if (room.players.has(socketId)) return roomId;
  }
  return null;
}

module.exports = {
  createRoom,
  joinRoom,
  leaveRoom,
  startGame,
  resetGame,
  findRoomBySocket,
};
