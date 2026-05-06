/**
 * components/MoonBackground.jsx — Atmospheric background with moon, stars,
 * and radial gradient. Pure CSS/SVG, no external assets needed.
 */

export default function MoonBackground({ subtle = false }) {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
      style={{ zIndex: 0 }}
    >
      {/* Deep space gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: subtle
            ? "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(139,92,246,0.12) 0%, transparent 70%)"
            : "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(109,40,217,0.25) 0%, rgba(10,8,18,0) 60%)",
        }}
      />

      {/* Moon */}
      <svg
        className="absolute"
        style={{ top: "-60px", right: "10%", width: "200px", opacity: subtle ? 0.3 : 0.6 }}
        viewBox="0 0 200 200"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="moonGrad" cx="40%" cy="40%">
            <stop offset="0%" stopColor="#e2d4f0" />
            <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.4" />
          </radialGradient>
          <filter id="moonBlur">
            <feGaussianBlur stdDeviation="2" />
          </filter>
        </defs>
        <circle cx="100" cy="100" r="80" fill="url(#moonGrad)" />
        {/* Craters */}
        <circle cx="70" cy="80" r="12" fill="rgba(0,0,0,0.15)" />
        <circle cx="120" cy="110" r="8" fill="rgba(0,0,0,0.1)" />
        <circle cx="90" cy="130" r="6" fill="rgba(0,0,0,0.12)" />
        {/* Glow ring */}
        <circle
          cx="100"
          cy="100"
          r="90"
          fill="none"
          stroke="rgba(167,139,250,0.2)"
          strokeWidth="20"
          filter="url(#moonBlur)"
        />
      </svg>

      {/* Stars — random-looking but deterministic positions */}
      {!subtle && (
        <svg
          className="absolute inset-0 w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          {STARS.map((s, i) => (
            <circle
              key={i}
              cx={`${s.x}%`}
              cy={`${s.y}%`}
              r={s.r}
              fill="white"
              opacity={s.o}
            />
          ))}
        </svg>
      )}

      {/* Bottom fog */}
      <div
        className="absolute bottom-0 left-0 right-0 h-40"
        style={{
          background: "linear-gradient(to top, rgba(10,8,18,1) 0%, transparent 100%)",
        }}
      />
    </div>
  );
}

// Deterministic "random" star positions (pre-computed for consistency)
const STARS = [
  { x: 5,  y: 10, r: 1.2, o: 0.8 },
  { x: 15, y: 5,  r: 0.8, o: 0.6 },
  { x: 25, y: 15, r: 1.0, o: 0.7 },
  { x: 35, y: 8,  r: 0.6, o: 0.9 },
  { x: 45, y: 20, r: 1.4, o: 0.5 },
  { x: 55, y: 6,  r: 0.9, o: 0.8 },
  { x: 65, y: 18, r: 1.1, o: 0.6 },
  { x: 75, y: 3,  r: 0.7, o: 0.9 },
  { x: 85, y: 12, r: 1.3, o: 0.7 },
  { x: 92, y: 25, r: 0.8, o: 0.5 },
  { x: 10, y: 30, r: 0.5, o: 0.6 },
  { x: 20, y: 40, r: 1.0, o: 0.4 },
  { x: 30, y: 22, r: 0.7, o: 0.7 },
  { x: 50, y: 35, r: 0.9, o: 0.5 },
  { x: 70, y: 28, r: 1.2, o: 0.6 },
  { x: 80, y: 42, r: 0.6, o: 0.8 },
  { x: 88, y: 38, r: 1.0, o: 0.4 },
  { x: 3,  y: 50, r: 0.8, o: 0.5 },
  { x: 42, y: 45, r: 1.1, o: 0.6 },
  { x: 60, y: 50, r: 0.7, o: 0.7 },
];
