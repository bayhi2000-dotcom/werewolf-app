/**
 * components/ErrorBanner.jsx — Displays a dismissible error message.
 */

export default function ErrorBanner({ message, onClose, className = "" }) {
  if (!message) return null;
  return (
    <div
      className={`flex items-start gap-3 bg-blood-900/50 border border-blood-600/50 text-blood-400 rounded-xl px-4 py-3 text-sm animate-scale-in ${className}`}
    >
      <span className="text-base">⚠️</span>
      <span className="flex-1">{message}</span>
      <button
        onClick={onClose}
        className="text-blood-400/60 hover:text-blood-400 text-lg leading-none flex-shrink-0 ml-1"
        aria-label="Dismiss"
      >
        ×
      </button>
    </div>
  );
}
