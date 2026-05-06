/**
 * pages/RolePage.jsx — Private role reveal page.
 *
 * Each player sees a face-down card. Tapping it flips to reveal their role.
 * The reveal animation uses a CSS 3D card flip + sound.
 * Other players' roles are NEVER shown — only the count.
 */

import { useState, useCallback } from "react";
import { playSound } from "../hooks/useSound";
import MoonBackground from "../components/MoonBackground";

const TEAM_STYLES = {
  wolves: {
    gradient: "from-red-950 via-red-900 to-red-800",
    border: "border-red-500/60",
    glow: "shadow-red-900/60",
    text: "text-red-300",
    badge: "bg-red-500/20 text-red-300 border-red-500/30",
  },
  village: {
    gradient: "from-emerald-950 via-emerald-900 to-teal-900",
    border: "border-emerald-500/60",
    glow: "shadow-emerald-900/60",
    text: "text-emerald-300",
    badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  },
};

export default function RolePage({ roomId, nickname, role, isHost, players, onReset, onLeave }) {
  const [revealed, setRevealed] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const handleReveal = useCallback(() => {
    if (revealed) return;
    setRevealed(true);
    playSound("reveal");
  }, [revealed]);

  const styles = role ? TEAM_STYLES[role.team] : TEAM_STYLES.village;

  return (
    <div className="relative min-h-screen flex flex-col items-center px-4 py-10 overflow-hidden">
      <MoonBackground />

      <div className="relative z-10 w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <p className="font-display text-xs tracking-[0.25em] text-moon-300/60 uppercase mb-1">
            Room {roomId}
          </p>
          <h2 className="font-display text-2xl font-bold text-moon-100">
            {nickname ? `${nickname}, ` : ""}your fate awaits
          </h2>
        </div>

        {/* Role card */}
        <div
          className="card-container w-full mb-8"
          style={{ height: "340px" }}
          onClick={handleReveal}
        >
          <div className={`card-inner ${revealed ? "flipped" : ""}`}>
            {/* Front — face down */}
            <div className="card-face glass glow-border rounded-3xl flex flex-col items-center justify-center cursor-pointer select-none">
              <div className="text-6xl mb-4 opacity-80">🌙</div>
              <p className="font-display text-xs tracking-[0.3em] text-moon-300/70 uppercase">
                Tap to reveal
              </p>
              <p className="font-display text-xs tracking-[0.2em] text-moon-300/40 uppercase mt-1">
                your role
              </p>
              {/* Shimmer overlay */}
              <div className="absolute inset-0 rounded-3xl shimmer-bg opacity-50 pointer-events-none" />
            </div>

            {/* Back — role revealed */}
            {role && (
              <div
                className={`card-face card-back rounded-3xl bg-gradient-to-br ${styles.gradient} border ${styles.border} shadow-2xl ${styles.glow} flex flex-col items-center justify-center p-8 select-none`}
              >
                <div className="text-8xl mb-4 drop-shadow-lg" role="img" aria-label={role.name}>
                  {role.emoji}
                </div>
                <h3 className="font-display text-3xl font-black tracking-wider text-white mb-2">
                  {role.name}
                </h3>
                <span
                  className={`font-display text-xs tracking-[0.2em] uppercase px-3 py-1 rounded-full border mb-4 ${styles.badge}`}
                >
                  {role.team === "wolves" ? "⚔️ Wolf Pack" : "🏡 Village"}
                </span>
                <p
                  className="text-center text-sm leading-relaxed opacity-90"
                  style={{ color: "rgba(255,255,255,0.75)" }}
                >
                  {role.description}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Player count summary (no roles leaked) */}
        <button
          onClick={() => setShowAll((s) => !s)}
          className="w-full glass rounded-xl px-4 py-3 text-moon-300/60 hover:text-moon-300 text-sm text-center transition-colors mb-4"
        >
          {showAll ? "Hide" : "Show"} players ({players.length})
        </button>

        {showAll && (
          <div className="glass rounded-xl p-4 mb-5 animate-scale-in">
            {players.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between py-2 border-b border-moon-600/10 last:border-0"
              >
                <span className="text-moon-100 text-sm">{p.nickname}</span>
                {p.isHost && (
                  <span className="text-xs text-moon-400 bg-moon-600/20 px-2 py-0.5 rounded-full">
                    Host
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Host — reset button */}
        {isHost && (
          <button
            onClick={onReset}
            className="w-full bg-ash-800 hover:bg-ash-700 border border-moon-600/30 hover:border-moon-400/50 text-moon-300 font-display uppercase tracking-widest text-sm py-3 rounded-xl transition-all duration-200 active:scale-95 mb-3"
          >
            🔄 Play Again
          </button>
        )}

        <button
          onClick={onLeave}
          className="w-full text-moon-300/40 hover:text-moon-300/70 text-sm py-2 transition-colors"
        >
          ← Leave Room
        </button>
      </div>
    </div>
  );
}
