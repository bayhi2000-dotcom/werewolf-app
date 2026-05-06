/**
 * pages/HomePage.jsx — Landing page.
 * Players enter their nickname then either create a new room or join one.
 */

import { useState, useCallback } from "react";
import socket from "../services/socket";
import ErrorBanner from "../components/ErrorBanner";
import MoonBackground from "../components/MoonBackground";

export default function HomePage({ error, onClearError, onNicknameSet, nickname: savedNickname }) {
  const [nickname, setNickname] = useState(savedNickname || "");
  const [roomCode, setRoomCode] = useState("");
  const [mode, setMode] = useState(null); // "create" | "join"
  const [localError, setLocalError] = useState("");

  const validate = useCallback(() => {
    if (!nickname.trim() || nickname.trim().length < 2) {
      setLocalError("Enter a nickname (at least 2 characters).");
      return false;
    }
    setLocalError("");
    onNicknameSet(nickname.trim());
    return true;
  }, [nickname, onNicknameSet]);

  const handleCreate = useCallback(() => {
    if (!validate()) return;
    socket.emit("create_room", { nickname: nickname.trim() });
  }, [validate, nickname]);

  const handleJoin = useCallback(() => {
    if (!validate()) return;
    if (!roomCode.trim()) {
      setLocalError("Enter a room code to join.");
      return;
    }
    socket.emit("join_room", {
      roomId: roomCode.trim().toUpperCase(),
      nickname: nickname.trim(),
    });
  }, [validate, nickname, roomCode]);

  const displayError = localError || error;

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center px-4 py-12 overflow-hidden">
      <MoonBackground />

      {/* Hero */}
      <div className="relative z-10 text-center mb-10 animate-fade-in">
        <div className="text-6xl mb-4 animate-float">🐺</div>
        <h1 className="font-display text-4xl sm:text-5xl font-black tracking-widest text-moon-100 mb-2 uppercase">
          Werewolf
        </h1>
        <p className="text-moon-300 text-lg font-body italic tracking-wide">
          The village sleeps. The hunt begins.
        </p>
      </div>

      {/* Card */}
      <div className="relative z-10 w-full max-w-sm glass glow-border rounded-2xl p-6 shadow-2xl animate-fade-in stagger-2">
        {displayError && (
          <ErrorBanner message={displayError} onClose={onClearError || (() => setLocalError(""))} />
        )}

        {/* Nickname input */}
        <div className="mb-6">
          <label className="font-display text-xs tracking-[0.2em] text-moon-300 uppercase block mb-2">
            Your Name
          </label>
          <input
            type="text"
            value={nickname}
            maxLength={20}
            onChange={(e) => setNickname(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (mode === "join" ? handleJoin() : handleCreate())}
            placeholder="Enter nickname…"
            className="w-full bg-ash-950 border border-moon-600/30 focus:border-moon-400 rounded-xl px-4 py-3 text-moon-100 text-lg placeholder-moon-300/30 transition-colors duration-200"
          />
        </div>

        {/* Mode toggle */}
        {!mode && (
          <div className="flex gap-3">
            <button
              onClick={() => setMode("create")}
              className="flex-1 bg-moon-600 hover:bg-moon-500 text-white font-display uppercase tracking-widest text-sm py-3 rounded-xl transition-all duration-200 active:scale-95"
            >
              Create Room
            </button>
            <button
              onClick={() => setMode("join")}
              className="flex-1 border border-moon-600/60 hover:border-moon-400 text-moon-300 hover:text-moon-100 font-display uppercase tracking-widest text-sm py-3 rounded-xl transition-all duration-200 active:scale-95"
            >
              Join Room
            </button>
          </div>
        )}

        {/* Create flow */}
        {mode === "create" && (
          <div className="animate-scale-in">
            <button
              onClick={handleCreate}
              className="w-full bg-moon-600 hover:bg-moon-500 text-white font-display uppercase tracking-widest text-sm py-3 rounded-xl transition-all duration-200 active:scale-95 mb-3"
            >
              🐺 Create New Room
            </button>
            <button
              onClick={() => setMode(null)}
              className="w-full text-moon-300/60 hover:text-moon-300 text-sm py-2 transition-colors"
            >
              ← Back
            </button>
          </div>
        )}

        {/* Join flow */}
        {mode === "join" && (
          <div className="animate-scale-in">
            <label className="font-display text-xs tracking-[0.2em] text-moon-300 uppercase block mb-2">
              Room Code
            </label>
            <input
              type="text"
              value={roomCode}
              maxLength={6}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && handleJoin()}
              placeholder="ABC123"
              className="w-full bg-ash-950 border border-moon-600/30 focus:border-moon-400 rounded-xl px-4 py-3 text-moon-100 text-lg text-center tracking-[0.3em] placeholder-moon-300/30 transition-colors duration-200 font-mono mb-4"
            />
            <button
              onClick={handleJoin}
              className="w-full bg-moon-600 hover:bg-moon-500 text-white font-display uppercase tracking-widest text-sm py-3 rounded-xl transition-all duration-200 active:scale-95 mb-3"
            >
              Join Room →
            </button>
            <button
              onClick={() => setMode(null)}
              className="w-full text-moon-300/60 hover:text-moon-300 text-sm py-2 transition-colors"
            >
              ← Back
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <p className="relative z-10 mt-8 text-moon-300/40 text-sm animate-fade-in stagger-4">
        3–15 players · Real-time · No account needed
      </p>
    </div>
  );
}
