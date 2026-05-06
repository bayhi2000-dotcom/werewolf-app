/**
 * hooks/useSocket.js — Provides a clean interface for subscribing to
 * socket events and emitting from components.
 *
 * Returns the socket instance plus a stable `emit` wrapper.
 * Handles cleanup automatically when the component unmounts.
 */

import { useEffect } from "react";
import socket from "../services/socket";

/**
 * Subscribe to a socket event for the lifetime of the component.
 *
 * @param {string} event - Socket event name
 * @param {Function} handler - Callback invoked with event data
 */
export function useSocketEvent(event, handler) {
  useEffect(() => {
    socket.on(event, handler);
    return () => {
      socket.off(event, handler);
    };
  }, [event, handler]);
}

/**
 * Returns the raw socket instance (for .emit, etc.).
 */
export function useSocket() {
  return socket;
}

export default socket;
