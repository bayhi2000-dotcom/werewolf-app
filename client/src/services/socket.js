/**
 * services/socket.js — Singleton Socket.io client instance.
 *
 * Importing this module from anywhere in the app always returns
 * the same connected socket, preventing duplicate connections.
 */

import { io } from "socket.io-client";

// The server URL is injected via Vite's env system.
// In development, Vite proxies /socket.io → localhost:4000.
// In production, point VITE_SERVER_URL to your deployed backend.
const SERVER_URL =
  import.meta.env.VITE_SERVER_URL || "http://localhost:4000";

const socket = io(SERVER_URL, {
  autoConnect: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});

export default socket;
