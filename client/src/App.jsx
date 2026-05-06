/**
 * App.jsx — Root component.
 *
 * Manages the global game state and routes between pages:
 *   "home"    → HomePage   (create / join room)
 *   "room"    → RoomPage   (lobby, player list)
 *   "reveal"  → RolePage   (private role reveal)
 *
 * All shared state (roomId, nickname, role, players) lives here
 * so page transitions are simple prop updates.
 */

import { useState, useCallback, useEffect } from "react";
import { useSocketEvent } from "./hooks/useSocket";
import { playSound } from "./hooks/useSound";
import socket from "./services/socket";

import HomePage from "./pages/HomePage";
import RoomPage from "./pages/RoomPage";
import RolePage from "./pages/RolePage";

const INITIAL_STATE = {
  page: "home",
  roomId: null,
  nickname: null,
  players: [],
  role: null,
  isHost: false,
  error: null,
};

export default function App() {
  const [state, setState] = useState(INITIAL_STATE);

  const patch = useCallback((updates) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  // ── Socket event listeners ──────────────────────────────────────────────────

  // Successful room creation
  useSocketEvent(
    "room_created",
    useCallback(
      ({ roomId, players }) => {
        playSound("join");
        patch({ page: "room", roomId, players, isHost: true, error: null });
      },
      [patch]
    )
  );

  // Successful room join
  useSocketEvent(
    "room_joined",
    useCallback(
      ({ roomId, players }) => {
        playSound("join");
        patch({ page: "room", roomId, players, isHost: false, error: null });
      },
      [patch]
    )
  );

  // Player list updated (someone joined / left)
  useSocketEvent(
    "player_list_update",
    useCallback(
      ({ players, newHostId }) => {
        patch({
          players,
          // Update host status if leadership transferred to us
          isHost: newHostId === socket.id ? true : state.isHost,
        });
      },
      [patch, state.isHost]
    )
  );

  // Game started — navigate everyone to the reveal page
  useSocketEvent(
    "game_started",
    useCallback(() => {
      playSound("start");
      patch({ page: "reveal" });
    }, [patch])
  );

  // Private role delivery
  useSocketEvent(
    "receive_role",
    useCallback(
      ({ role }) => {
        patch({ role });
      },
      [patch]
    )
  );

  // Game reset — return to lobby
  useSocketEvent(
    "game_reset",
    useCallback(
      ({ players }) => {
        patch({ page: "room", players, role: null });
      },
      [patch]
    )
  );

  // Server-sent errors
  useSocketEvent(
    "error",
    useCallback(
      ({ message }) => {
        playSound("error");
        patch({ error: message });
      },
      [patch]
    )
  );

  // ── Render ──────────────────────────────────────────────────────────────────

  const clearError = useCallback(() => patch({ error: null }), [patch]);

  const goHome = useCallback(() => setState(INITIAL_STATE), []);

  if (state.page === "room") {
    return (
      <RoomPage
        roomId={state.roomId}
        nickname={state.nickname}
        players={state.players}
        isHost={state.isHost}
        error={state.error}
        onClearError={clearError}
        onLeave={goHome}
      />
    );
  }

  if (state.page === "reveal") {
    return (
      <RolePage
        roomId={state.roomId}
        nickname={state.nickname}
        role={state.role}
        isHost={state.isHost}
        players={state.players}
        onReset={() => socket.emit("reset_game", { roomId: state.roomId })}
        onLeave={goHome}
      />
    );
  }

  // Default: home
  return (
    <HomePage
      error={state.error}
      onClearError={clearError}
      onNicknameSet={(nickname) => patch({ nickname })}
      nickname={state.nickname}
    />
  );
}
