/**
 * pages/RoomPage.jsx — The waiting lobby.
 * Shows the room code, connected players, and (for the host) a Start button.
 */

import { useCallback } from "react";
import socket from "../services/socket";
import ErrorBanner from "../components/ErrorBanner";
import PlayerList from "../components/PlayerList";
import CopyRoomLink from "../components/CopyRoomLink";
import MoonBackground from "../components/MoonBackground";

export default function RoomPage({
  roomId,
  nickname,
  players,
  isHost,
  error,
  onClearError,
  onLeave,
}) {
  const handleStart = useCallback(() => {
    socket.emit("start_game", { roomId });
  }, [roomId]);

  const canStart = players.length >= 3;

  return (
    <div className="relative min-h-screen flex flex-col items-center px-4 py-10 overflow-hidden">
      <MoonBackground subtle />

      <div className="relative z-10 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <p className="font-display text-xs tracking-[0.25em] text-moon-300/60 uppercase mb-2">
            Room Code
          </p>
          <h2 className="font-display text-5xl font-black tracking-[0.3em] text-moon-100 mb-4">
            {roomId}
          </h2>
          <CopyRoomLink roomId={roomId} />
        </div>

        {error && (
          <ErrorBanner message={error} onClose={onClearError} className="mb-4" />
        )}

        {/* Player list */}
        <div className="glass glow-border rounded-2xl p-5 mb-5 animate-fade-in stagger-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-xs tracking-[0.2em] text-moon-300/70 uppercase">
              Players
            </h3>
            <span className="font-mono text-xs text-moon-400 bg-moon-600/20 px-2 py-0.5 rounded-full">
              {players.length}
            </span>
          </div>
          <PlayerList players={players} currentSocketId={socket.id} />

          {players.length < 3 && (
            <p className="text-center text-moon-300/40 text-sm mt-4 italic">
              Waiting for more players… (need at least 3)
            </p>
          )}
        </div>

        {/* Host controls */}
        {isHost ? (
          <div className="animate-fade-in stagger-3">
            <button
              onClick={handleStart}
              disabled={!canStart}
              className={`w-full font-display uppercase tracking-widest text-sm py-4 rounded-xl transition-all duration-200 active:scale-95 mb-3
                ${
                  canStart
                    ? "bg-blood-600 hover:bg-blood-500 text-white shadow-lg shadow-blood-900/50"
                    : "bg-ash-800 text-moon-300/30 cursor-not-allowed"
                }`}
            >
              {canStart ? "⚔️  Start Game" : `Need ${3 - players.length} more player${3 - players.length === 1 ? "" : "s"}`}
            </button>
          </div>
        ) : (
          <p className="text-center text-moon-300/50 text-sm animate-fade-in stagger-3 italic">
            Waiting for the host to start…
          </p>
        )}

        {/* Role count preview */}
        {players.length >= 3 && (
          <RolePreview playerCount={players.length} />
        )}

        {/* Leave */}
        <button
          onClick={onLeave}
          className="w-full mt-6 text-moon-300/40 hover:text-moon-300/70 text-sm py-2 transition-colors"
        >
          ← Leave Room
        </button>
      </div>
    </div>
  );
}

/** Shows a preview of what roles will be in play. */
function RolePreview({ playerCount }) {
  const preview = buildPreview(playerCount);
  return (
    <div className="mt-5 glass rounded-xl p-4 animate-fade-in stagger-4">
      <p className="font-display text-xs tracking-[0.2em] text-moon-300/60 uppercase mb-3 text-center">
        Roles in play
      </p>
      <div className="flex flex-wrap gap-2 justify-center">
        {preview.map(({ emoji, name, count, color }) => (
          <span
            key={name}
            className="text-xs px-3 py-1 rounded-full border"
            style={{ borderColor: color + "55", color, backgroundColor: color + "18" }}
          >
            {emoji} {name} ×{count}
          </span>
        ))}
      </div>
    </div>
  );
}

function buildPreview(n) {
  let wolves;
  if (n <= 6) wolves = 1;
  else if (n <= 9) wolves = 2;
  else if (n <= 12) wolves = 3;
  else wolves = Math.floor(n * 0.25);

  const roles = [{ name: "Werewolf", emoji: "🐺", color: "#ef4444", count: wolves }];
  let remaining = n - wolves;

  if (n >= 5 && remaining > 0) { roles.push({ name: "Seer", emoji: "🔮", color: "#a855f7", count: 1 }); remaining--; }
  if (n >= 7 && remaining > 0) { roles.push({ name: "Witch", emoji: "🧙", color: "#06b6d4", count: 1 }); remaining--; }
  if (n >= 10 && remaining > 0) { roles.push({ name: "Hunter", emoji: "🏹", color: "#f97316", count: 1 }); remaining--; }
  if (remaining > 0) roles.push({ name: "Villager", emoji: "🧑‍🌾", color: "#22c55e", count: remaining });

  return roles;
}
