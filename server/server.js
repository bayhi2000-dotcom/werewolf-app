/**
 * server.js — Entry point for the Werewolf backend.
 * Sets up Express, CORS, Socket.io, and mounts all socket handlers.
 */

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const registerSocketHandlers = require("./sockets/socketHandler");
const roomRoutes = require("./controllers/roomController");

const app = express();
const httpServer = http.createServer(app);

// ─── CORS ─────────────────────────────────────────────────────────────────────
const ALLOWED_ORIGINS = process.env.CLIENT_URL
  ? [process.env.CLIENT_URL]
  : ["http://localhost:5173", "http://localhost:3000"];

app.use(
  cors({
    origin: ALLOWED_ORIGINS,
    methods: ["GET", "POST"],
    credentials: true,
  })
);
app.use(express.json());

// ─── REST ROUTES (lightweight, mostly for health check) ──────────────────────
app.use("/api/rooms", roomRoutes);

app.get("/health", (_req, res) => res.json({ status: "ok" }));

// ─── SOCKET.IO ────────────────────────────────────────────────────────────────
const io = new Server(httpServer, {
  cors: {
    origin: ALLOWED_ORIGINS,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Pass `io` into socket handler so it can broadcast to rooms
registerSocketHandlers(io);

// ─── START ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => {
  console.log(`🐺 Werewolf server running on port ${PORT}`);
});
