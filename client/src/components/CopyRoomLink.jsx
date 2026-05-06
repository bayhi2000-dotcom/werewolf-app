/**
 * components/CopyRoomLink.jsx — "Copy Room Code" button with feedback.
 */

import { useState, useCallback } from "react";

export default function CopyRoomLink({ roomId }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      // Copy a joinable URL if possible, otherwise just the room code
      const text = `${window.location.origin}?room=${roomId}`;
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for environments without clipboard API
      try {
        await navigator.clipboard.writeText(roomId);
      } catch {}
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [roomId]);

  return (
    <button
      onClick={handleCopy}
      className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-display tracking-widest uppercase transition-all duration-200 active:scale-95
        ${
          copied
            ? "border-emerald-500/60 text-emerald-400 bg-emerald-500/10"
            : "border-moon-600/40 text-moon-300/60 hover:border-moon-400/60 hover:text-moon-300 bg-transparent"
        }`}
    >
      {copied ? (
        <>✓ Copied!</>
      ) : (
        <>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          Copy Room Link
        </>
      )}
    </button>
  );
}
