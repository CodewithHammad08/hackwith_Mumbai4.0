import { memo } from "react";
import { POSTER_THEMES } from "../constants/timelineThemes";

/**
 * Physical distressed vintage event poster pinned/shot onto the concrete wall.
 * Each of the 6 phases has bespoke ink/paper distress, natural rotation,
 * and an authentic bullet crater + radial plaster cracks at its anchor point.
 */

const BulletCraterSvg = ({ accent, isFinale }) => (
  <svg
    viewBox="0 0 80 80"
    className="w-full h-full overflow-visible pointer-events-none"
    aria-hidden="true"
  >
    {/* Radial concrete fracture lines */}
    <g stroke="#050507" strokeWidth="1.7" fill="none" strokeLinecap="round">
      <path d="M40 40 L12 18 L4 22" />
      <path d="M40 40 L67 16 L76 21" />
      <path d="M40 40 L72 48 L79 56" />
      <path d="M40 40 L52 71 L58 79" />
      <path d="M40 40 L19 67 L11 75" />
      <path d="M40 40 L8 42 L2 36" />
      <path d="M26 29 L22 14" strokeWidth="1" />
      <path d="M55 27 L64 8" strokeWidth="1" />
    </g>
    {/* Plaster highlight edge on cracks */}
    <g stroke="rgba(255,255,255,0.16)" strokeWidth="0.7" fill="none">
      <path d="M41 41 L13 19" />
      <path d="M41 41 L68 17" />
      <path d="M41 41 L53 72" />
    </g>
    {/* Scorched halo */}
    <circle cx="40" cy="40" r="14" fill="rgba(0,0,0,0.68)" />
    <circle
      cx="40"
      cy="40"
      r="9"
      fill="none"
      stroke={isFinale ? accent : "rgba(255,255,255,0.18)"}
      strokeWidth="1.1"
      opacity="0.75"
    />
    {/* Deep entry hole */}
    <circle cx="40" cy="40" r="5.5" fill="#030305" />
    <circle cx="38.5" cy="38.5" r="2" fill="rgba(255,255,255,0.15)" />
  </svg>
);

const TimelinePoster = memo(({
  item,
  index,
  posterRef,
  crackRef,
  impactTargetRef,
  isActive,
}) => {
  const theme = POSTER_THEMES[index] || POSTER_THEMES[0];
  const isLightPaper = index === 1;

  const impactCornerClass =
    theme.impactPos === "top-right"
      ? "-top-2 -right-2 sm:-top-3 sm:-right-3"
      : theme.impactPos === "top-center"
      ? "-top-3 sm:-top-4 left-1/2 -translate-x-1/2"
      : "-top-2 -left-2 sm:-top-3 sm:-left-3";

  const tapeClass =
    theme.tapePos === "top-right"
      ? "-top-2.5 right-5 rotate-[14deg]"
      : theme.tapePos === "bottom-right"
      ? "-bottom-2.5 right-6 -rotate-[11deg]"
      : theme.tapePos === "bottom-left"
      ? "-bottom-2.5 left-6 rotate-[12deg]"
      : "-top-2.5 left-5 -rotate-[13deg]";

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Persistent concrete bullet hole & radial cracks behind poster corner */}
      <div
        ref={crackRef}
        className={`absolute ${impactCornerClass} w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 z-30 pointer-events-none opacity-0`}
      >
        <BulletCraterSvg accent={theme.accent} isFinale={theme.isFinale} />
      </div>

      {/* Exact bullet impact coordinates anchor for Canvas VFX */}
      <div
        ref={impactTargetRef}
        className={`absolute ${impactCornerClass} w-2 h-2 pointer-events-none`}
        aria-hidden="true"
      />

      {/* Grand Finale wall neon spill (blur-free multi-stop gradient for fast compositing) */}
      {theme.isFinale && (
        <div
          className="absolute -inset-8 pointer-events-none -z-10 transition-opacity duration-500"
          style={{
            opacity: isActive ? 0.92 : 0.3,
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(255,46,136,0.34) 0%, rgba(106,61,240,0.2) 38%, transparent 72%)",
          }}
        />
      )}

      {/* Physical Poster Sheet */}
      <article
        ref={posterRef}
        style={{
          transform: `rotate(${theme.rotate})`,
          transformOrigin: "center center",
          willChange: "transform, opacity",
        }}
        className="relative w-full opacity-0 select-text"
      >
        {/* Aged masking tape / wheatpaste strip holding poster corner */}
        <div
          className={`absolute ${tapeClass} w-11 h-4 z-30 pointer-events-none opacity-80`}
          style={{
            background: isLightPaper
              ? "rgba(180, 158, 108, 0.72)"
              : "rgba(218, 200, 158, 0.58)",
            boxShadow: "0 2px 4px rgba(0,0,0,0.45)",
            clipPath: "polygon(4% 0%, 96% 4%, 100% 94%, 0% 100%)",
          }}
          aria-hidden="true"
        />

        <div
          style={{
            backgroundColor: theme.bg,
            backgroundImage: theme.paperTint,
            clipPath: theme.clipPath,
            border: `1.5px solid ${theme.borderColor}`,
            boxShadow: theme.isFinale
              ? "0 22px 46px -10px rgba(0,0,0,0.95), 0 0 28px rgba(255,46,136,0.28), inset 0 0 26px rgba(0,0,0,0.55)"
              : "0 18px 34px -8px rgba(0,0,0,0.9), 0 4px 10px rgba(0,0,0,0.75), inset 0 0 22px rgba(0,0,0,0.42)",
          }}
          className="relative overflow-hidden px-4 py-3 sm:px-5 sm:py-3.5"
        >
          {/* Printed ink halftone & paper texture overlay */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.14] mix-blend-overlay"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.65) 0.75px, transparent 0.75px)",
              backgroundSize: "5px 5px",
            }}
            aria-hidden="true"
          />

          {/* Distressed vertical wheatpaste fold crease */}
          <div
            className="absolute inset-y-0 left-[32%] w-[2px] pointer-events-none opacity-25"
            style={{
              background: isLightPaper
                ? "linear-gradient(to bottom, transparent, rgba(70,50,30,0.55) 35%, rgba(255,255,255,0.35) 55%, transparent)"
                : "linear-gradient(to bottom, transparent, rgba(0,0,0,0.75) 40%, rgba(255,255,255,0.12) 60%, transparent)",
            }}
            aria-hidden="true"
          />

          {/* Extra wear & edge grime for Phase 04 & Phase 05 */}
          {theme.heavyDistress && (
            <div
              className="absolute inset-0 pointer-events-none opacity-45"
              style={{
                background:
                  "linear-gradient(12deg, rgba(0,0,0,0.48) 0%, transparent 28%, transparent 72%, rgba(0,0,0,0.52) 100%)",
              }}
              aria-hidden="true"
            />
          )}

          {/* Top Rule & Phase Stamp + Time */}
          <div
            className="relative z-10 flex items-center justify-between gap-2 pb-2 mb-2.5 border-b"
            style={{
              borderColor: isLightPaper
                ? "rgba(21,18,20,0.22)"
                : "rgba(255,255,255,0.14)",
            }}
          >
            <span
              className="inline-block font-mono text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.2em] px-2 py-0.5"
              style={{
                backgroundColor: theme.badgeBg,
                color: theme.badgeInk,
              }}
            >
              {item.phase}
            </span>

            <div className="flex items-center gap-2">
              {theme.isFinale && (
                <span className="font-mono text-[9px] sm:text-[10px] font-black uppercase tracking-[0.18em] px-1.5 py-0.5 bg-[#ff2e88] text-white">
                  ₹1,50,000 FINALE
                </span>
              )}
              <span
                className="font-anton text-xl sm:text-2xl leading-none tracking-wide"
                style={{
                  color: theme.isFinale
                    ? "#ffd23f"
                    : isLightPaper
                    ? theme.accent
                    : theme.accent,
                  textShadow: theme.isFinale
                    ? "0 0 14px rgba(255,210,63,0.45)"
                    : "none",
                }}
              >
                {item.time}
              </span>
            </div>
          </div>

          {/* Bold Condensed 80s Poster Headline */}
          <h3
            className="relative z-10 font-anton uppercase leading-[0.95] tracking-[0.015em] text-xl sm:text-2xl lg:text-[1.6rem] mb-1.5"
            style={{
              color: theme.ink,
              textShadow: isLightPaper
                ? "1px 1px 0 rgba(200,35,51,0.28)"
                : theme.isFinale
                ? "2px 2px 0 #ff2e88, -1px -1px 0 rgba(41,212,216,0.55)"
                : `1.5px 1.5px 0 ${theme.secondaryAccent || theme.accent}55`,
            }}
          >
            {item.title}
          </h3>

          {/* Sharp Readable Event Description */}
          <p
            className="relative z-10 font-inter text-xs sm:text-[13px] leading-snug font-medium"
            style={{ color: theme.mutedInk }}
          >
            {item.description}
          </p>

          {/* Subtle vintage poster print footer bar */}
          <div
            className="relative z-10 mt-2.5 pt-1.5 flex items-center justify-between text-[9px] font-mono uppercase tracking-[0.22em] opacity-70 border-t border-dashed"
            style={{
              color: theme.mutedInk,
              borderColor: isLightPaper
                ? "rgba(21,18,20,0.22)"
                : "rgba(255,255,255,0.14)",
            }}
          >
            <span>HWM 4.0 // MIAMI WIRE</span>
            <span
              style={{ color: theme.accent }}
              className="font-bold"
            >
              {theme.isFinale ? "★ GRAND SLAM" : `SHOT 0${index + 1}`}
            </span>
          </div>
        </div>
      </article>
    </div>
  );
});

TimelinePoster.displayName = "TimelinePoster";

export default TimelinePoster;
