/**
 * sockets/socketHandler.js — Registers all Socket.io event handlers.
 *
 * Event contract (client ↔ server):
 *
 * Client emits            Server emits back
 * ─────────────────────── ────────────────────────────────────────────────────
 * create_room             room_created  | error
 * join_room               room_joined   | error
 * start_game              game_started  | error
 * reset_game              game_reset    | error
 * disconnect              (handled internally)
 *
 * Broadcast events (to everyone in room):
 *   player_list_update    → full player list
 *   game_started          → signals all clients to move to role-reveal page
 *   game_reset            → signals all clients to return to lobby
 *
 * Private event (to individual socket only):
 *   receive_role          → { role } — NEVER broadcast
 */

const roomService = require("../services/roomService");
const { getPlayers } = require("../models/Room");

/**
 * @param {import("socket.io").Server} io
 */
function registerSocketHandlers(io) {
  io.on("connection", (socket) => {
    console.log(`[Socket] Connected: ${socket.id}`);

    // ── CREATE ROOM ──────────────────────────────────────────────────────────
    socket.on("create_room", ({ nickname }) => {
      const result = roomService.createRoom(socket.id, nickname);
      if (!result.success) {
        return socket.emit("error", { message: result.error });
      }

      // Join the Socket.io room channel so broadcasts reach the right players
      socket.join(result.roomId);

      socket.emit("room_created", {
        roomId: result.roomId,
        players: getPlayers(result.roomId),
      });

      console.log(`[Room ${result.roomId}] Created by "${nickname}"`);
    });

    // ── JOIN ROOM ────────────────────────────────────────────────────────────
    socket.on("join_room", ({ roomId, nickname }) => {
      const upperRoomId = (roomId || "").toUpperCase().trim();
      const result = roomService.joinRoom(upperRoomId, socket.id, nickname);

      if (!result.success) {
        return socket.emit("error", { message: result.error });
      }

      socket.join(upperRoomId);

      const players = getPlayers(upperRoomId);

      // Confirm to the joining player
      socket.emit("room_joined", { roomId: upperRoomId, players });

      // Notify everyone in the room (including the new player) of the updated list
      io.to(upperRoomId).emit("player_list_update", { players });

      console.log(`[Room ${upperRoomId}] "${nickname}" joined`);
    });

    // ── START GAME ───────────────────────────────────────────────────────────
    socket.on("start_game", ({ roomId }) => {
      const result = roomService.startGame(roomId, socket.id);

      if (!result.success) {
        return socket.emit("error", { message: result.error });
      }

      // 1. Tell everyone the game has started (they navigate to role-reveal)
      io.to(roomId).emit("game_started", { roomId });

      // 2. Send each player their OWN role privately — no broadcast
      for (const [socketId, role] of result.assignments) {
        io.to(socketId).emit("receive_role", { role });
      }

      console.log(`[Room ${roomId}] Game started`);
    });

    // ── RESET GAME ───────────────────────────────────────────────────────────
    socket.on("reset_game", ({ roomId }) => {
      const result = roomService.resetGame(roomId, socket.id);

      if (!result.success) {
        return socket.emit("error", { message: result.error });
      }

      const players = getPlayers(roomId);
      io.to(roomId).emit("game_reset", { players });

      console.log(`[Room ${roomId}] Game reset`);
    });

    // ── DISCONNECT ───────────────────────────────────────────────────────────
    socket.on("disconnect", () => {
      console.log(`[Socket] Disconnected: ${socket.id}`);

      // Find which room this socket was in
      const roomId = roomService.findRoomBySocket(socket.id);
      if (!roomId) return;

      const result = roomService.leaveRoom(roomId, socket.id);

      if (!result) {
        // Room was deleted (it was empty)
        console.log(`[Room ${roomId}] Deleted (empty after disconnect)`);
        return;
      }

      // Notify remaining players
      io.to(roomId).emit("player_list_update", {
        players: result.players,
        newHostId: result.newHostId,
      });

      console.log(
        `[Room ${roomId}] Player ${socket.id} left. Remaining: ${result.players.length}`
      );
    });
  });
}

module.exports = registerSocketHandlers;
