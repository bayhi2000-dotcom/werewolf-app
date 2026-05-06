/**
 * controllers/roomController.js — Lightweight REST endpoints.
 * Most game logic goes through Socket.io; these are utility endpoints.
 */

const express = require("express");
const router = express.Router();
const { getRoom, getPlayers } = require("../models/Room");

// GET /api/rooms/:id — check if a room exists before attempting to join
router.get("/:id", (req, res) => {
  const roomId = req.params.id.toUpperCase().trim();
  const room = getRoom(roomId);
  if (!room) {
    return res.status(404).json({ exists: false, error: "Room not found." });
  }
  return res.json({
    exists: true,
    roomId,
    playerCount: room.players.size,
    gameState: room.gameState,
  });
});

module.exports = router;
