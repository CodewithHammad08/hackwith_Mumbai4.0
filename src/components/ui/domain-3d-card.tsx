import React, { memo, useRef, useState } from "react";

export interface DomainItem {
  id: string;
  number: string;
  badge: string;
  title: string;
  prize: string;
  category: string;
  description: string;
  challenge: string;
  tags?: string[];
  color: string;
  icon: string;
}

export interface Domain3DCardProps {
  domain: DomainItem;
  index?: number;
  cardRef?: (el: HTMLDivElement | null) => void;
}

/**
 * Tactile GTA mission-selection domain card with real-time 3D cursor tilt,
 * depth-separated parallax layers (translateZ), and dynamic neon rim lighting.
 */
export const Domain3DCard: React.FC<Domain3DCardProps> = memo(
  ({ domain, cardRef }) => {
    const tiltRef = useRef<HTMLDivElement | null>(null);
    const [glowPos, setGlowPos] = useState({ x: 50, y: 50, active: false });

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      const el = tiltRef.current;
      if (!el || e.pointerType === "touch") return;
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotY = (px - 0.5) * 16; // +-8deg horizontal 3D tilt
      const rotX = (0.5 - py) * 14; // +-7deg vertical 3D tilt

      el.style.transform = `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(14px) scale3d(1.018, 1.018, 1.018)`;
      setGlowPos({ x: px * 100, y: py * 100, active: true });
    };

    const handlePointerLeave = () => {
      const el = tiltRef.current;
      if (el) {
        el.style.transform =
          "perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0px) scale3d(1, 1, 1)";
      }
      setGlowPos((prev) => ({ ...prev, active: false }));
    };

    return (
      <div
        ref={cardRef}
        className="domain-card-3d-slot relative hover:will-change-transform"
        style={{ perspective: "1350px" }}
      >
        <div
          ref={tiltRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          style={
            {
              "--domain-accent": domain.color || "#ffd23f",
              transformStyle: "preserve-3d",
              transition:
                "transform 260ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease",
            } as React.CSSProperties
          }
          className="group relative h-full rounded-2xl bg-[#110d1c]/95 md:bg-[#110d1c]/90 md:backdrop-blur-md text-white p-6 md:p-7 border-2 border-[#ffd23f]/35 hover:border-[var(--domain-accent)] flex flex-col justify-between shadow-[0_18px_40px_rgba(0,0,0,0.65),4px_4px_0px_#000] hover:shadow-[0_28px_60px_-10px_rgba(0,0,0,0.9),0_0_30px_-6px_var(--domain-accent),5px_5px_0px_#000]"
        >
          {/* Specular Spotlight & Glowing Border Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
            style={{
              opacity: glowPos.active ? 1 : 0,
              background: `radial-gradient(360px circle at ${glowPos.x}% ${glowPos.y}%, ${domain.color}2e, transparent 62%)`,
            }}
          />

          {/* Metallic Top Trim Line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-0 h-[2px] rounded-full opacity-75 group-hover:opacity-100 transition-opacity"
            style={{
              background: `linear-gradient(90deg, transparent, ${domain.color}, #ffd23f, transparent)`,
            }}
          />

          {/* Corner HUD Reticle Brackets */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 left-2.5 w-2.5 h-2.5 border-t-2 border-l-2 border-white/15 group-hover:border-[var(--domain-accent)] transition-colors"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 right-2.5 w-2.5 h-2.5 border-t-2 border-r-2 border-white/15 group-hover:border-[var(--domain-accent)] transition-colors"
          />

          {/* Top Content Layer (subtle Z-depth pop on hover) */}
          <div style={{ transform: "translateZ(18px)" }}>
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="text-[11px] px-2.5 py-1 font-black uppercase tracking-wider rounded bg-[#e63946] text-white border border-black shadow-[2px_2px_0px_#000]">
                {domain.number}
              </span>
              <span className="text-[10px] md:text-xs font-mono font-black bg-[#ffd23f] text-black px-2.5 py-1 rounded border border-black">
                ★ {domain.prize}
              </span>
            </div>

            <div className="mb-2.5">
              <span
                className="text-xs font-black uppercase tracking-widest flex items-center gap-1.5"
                style={{ color: domain.color || "#ffd23f" }}
              >
                <span>{domain.icon}</span>
                <span>{domain.badge}</span>
              </span>
              <h3 className="font-round-bold text-2xl font-black uppercase leading-tight mt-1 text-white group-hover:text-[#ffe48c] transition-colors">
                {domain.title}
              </h3>
            </div>

            <p className="text-xs md:text-sm text-zinc-300 leading-relaxed font-sans mb-4">
              {domain.description}
            </p>
          </div>

          {/* Challenge Dossier Box (highest Z-depth layer) */}
          <div
            style={{ transform: "translateZ(26px)" }}
            className="bg-black/55 p-3.5 rounded-xl border border-[#ffd23f]/25 group-hover:border-[var(--domain-accent)]/60 transition-colors"
          >
            <span className="text-[10px] font-black uppercase text-[#ff8c38] tracking-wider block mb-1">
              DOMAIN SCOPE &amp; CHALLENGE:
            </span>
            <p className="text-xs font-semibold text-zinc-100 italic leading-relaxed">
              &ldquo;{domain.challenge}&rdquo;
            </p>
          </div>
        </div>
      </div>
    );
  }
);

Domain3DCard.displayName = "Domain3DCard";

export default Domain3DCard;
