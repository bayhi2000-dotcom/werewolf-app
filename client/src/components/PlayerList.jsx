/**
 * components/PlayerList.jsx — Renders the list of players in the lobby.
 * Highlights the current user and the host.
 */

export default function PlayerList({ players, currentSocketId }) {
  if (!players || players.length === 0) {
    return (
      <p className="text-moon-300/40 text-sm text-center italic">No players yet…</p>
    );
  }

  return (
    <ul className="space-y-2">
      {players.map((player, i) => {
        const isMe = player.id === currentSocketId;
        return (
          <li
            key={player.id}
            className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-300 animate-fade-in`}
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            {/* Avatar letter */}
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-sm flex-shrink-0 ${
                isMe
                  ? "bg-moon-600 text-white"
                  : "bg-ash-800 text-moon-300/70"
              }`}
            >
              {player.nickname[0]?.toUpperCase()}
            </div>

            {/* Name */}
            <span
              className={`flex-1 text-base ${
                isMe ? "text-moon-100 font-semibold" : "text-moon-100/80"
              }`}
            >
              {player.nickname}
              {isMe && (
                <span className="ml-2 text-xs text-moon-400 opacity-70">(you)</span>
              )}
            </span>

            {/* Badges */}
            {player.isHost && (
              <span className="text-xs font-display tracking-wider text-moon-400 bg-moon-600/20 border border-moon-600/30 px-2 py-0.5 rounded-full">
                Host
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
