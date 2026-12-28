import React, { memo, useRef, useState } from "react";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

export interface DomainItem {
  id: string;
  number: string;
  shortLabel?: string;
  badge: string;
  title: string;
  prize: string;
  category: string;
  description: string;
  challenge: string;
  focusAreas?: string[];
  tags?: string[];
  color: string;
  icon: string;
}

export interface Domain3DCardProps {
  domain: DomainItem;
  index?: number;
  cardRef?: (el: HTMLDivElement | null) => void;
  onInspect?: (domain: DomainItem) => void;
}

/**
 * Tactile GTA mission-selection track card displaying full official focus areas,
 * suggested technologies, real-time 3D cursor tilt, and neon rim lighting.
 */
export const Domain3DCard: React.FC<Domain3DCardProps> = memo(
  ({ domain, cardRef, onInspect }) => {
    const tiltRef = useRef<HTMLDivElement | null>(null);
    const [glowPos, setGlowPos] = useState({ x: 50, y: 50, active: false });

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      const el = tiltRef.current;
      if (!el || e.pointerType === "touch") return;
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotY = (px - 0.5) * 14;
      const rotX = (0.5 - py) * 12;

      el.style.transform = `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(12px) scale3d(1.015, 1.015, 1.015)`;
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

    const focusAreas = domain.focusAreas || [];
    const techTags = domain.tags || [];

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
          onClick={() => onInspect?.(domain)}
          role={onInspect ? "button" : undefined}
          tabIndex={onInspect ? 0 : undefined}
          onKeyDown={(e) => {
            if (onInspect && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              onInspect(domain);
            }
          }}
          style={
            {
              "--domain-accent": domain.color || "#ffd23f",
              transformStyle: "preserve-3d",
              transition:
                "transform 260ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease",
            } as React.CSSProperties
          }
          className="group relative h-full rounded-2xl bg-[#110d1c]/95 md:bg-[#110d1c]/90 md:backdrop-blur-md text-white p-5 md:p-6 border-2 border-[#ffd23f]/30 hover:border-[var(--domain-accent)] flex flex-col justify-between gap-4 shadow-[0_18px_40px_rgba(0,0,0,0.65),4px_4px_0px_#000] hover:shadow-[0_28px_60px_-10px_rgba(0,0,0,0.9),0_0_30px_-6px_var(--domain-accent),5px_5px_0px_#000] cursor-pointer"
        >
          {/* Specular Spotlight */}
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

          {/* Top Content Layer */}
          <div style={{ transform: "translateZ(18px)" }}>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span
                className="text-[11px] px-2.5 py-1 font-black uppercase tracking-wider rounded text-black border border-black shadow-[2px_2px_0px_#000]"
                style={{ backgroundColor: domain.color || "#ffd23f" }}
              >
                {domain.number}
              </span>
              <span className="text-[10px] font-mono font-black bg-[#ffd23f] text-black px-2 py-0.5 rounded border border-black">
                ★ {domain.prize}
              </span>
            </div>

            <div className="mb-2">
              <span
                className="text-[10px] font-black uppercase tracking-[0.16em] flex items-center gap-1.5"
                style={{ color: domain.color || "#ffd23f" }}
              >
                <span>{domain.icon}</span>
                <span className="truncate">{domain.badge}</span>
              </span>
              <h3 className="font-round-bold text-lg md:text-xl font-black uppercase leading-tight mt-1 text-white group-hover:text-[#ffe48c] transition-colors">
                {domain.title}
              </h3>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed font-sans mb-3">
              {domain.description}
            </p>

            {/* Focus Areas */}
            {focusAreas.length > 0 && (
              <div className="bg-black/50 p-3 rounded-xl border border-white/10 space-y-1.5">
                <span className="text-[10px] font-mono font-black uppercase text-[#ffd23f] tracking-wider block">
                  FOCUS AREAS ({focusAreas.length})
                </span>
                <ul className="space-y-1">
                  {focusAreas.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-1.5 text-[11px] text-zinc-200 leading-snug"
                    >
                      <CheckCircle2
                        className="w-3 h-3 shrink-0 mt-0.5"
                        style={{ color: domain.color }}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Suggested Technologies & Action */}
          <div style={{ transform: "translateZ(24px)" }} className="space-y-2.5">
            {techTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {techTags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/15 text-zinc-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {onInspect && (
              <div className="pt-1 flex items-center justify-between border-t border-white/10 text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 group-hover:text-[#ffd23f] transition-colors">
                <span>OPEN FULL TRACK DOSSIER</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
);

Domain3DCard.displayName = "Domain3DCard";

export default Domain3DCard;
