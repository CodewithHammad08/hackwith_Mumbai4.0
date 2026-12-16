import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import type { OrganizerProfile } from "../../constants/clubFooterData";

export interface OrganizerCardProps {
  organizer: OrganizerProfile;
  index?: number;
}

export const OrganizerCard: React.FC<OrganizerCardProps> = ({
  organizer,
  index = 0,
}) => {
  const [imgError, setImgError] = useState(false);
  const telHref = organizer.phone
    ? `tel:${organizer.phone.replace(/\s+/g, "")}`
    : undefined;
  const altTelHref = organizer.altPhone
    ? `tel:${organizer.altPhone.replace(/\s+/g, "")}`
    : undefined;

  return (
    <motion.article
      initial={{ opacity: 0, y: 28, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.55,
        delay: index * 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={
        {
          "--org-accent": organizer.accentColor,
        } as React.CSSProperties
      }
      className="group relative flex flex-col justify-between rounded-2xl bg-[#0b0a13] border border-white/10 p-4 sm:p-6 overflow-hidden transition-[transform,border-color,box-shadow] duration-300 [@media(hover:hover)]:hover:-translate-y-1.5 [@media(hover:hover)]:hover:border-[var(--org-accent)] [@media(hover:hover)]:hover:shadow-[0_18px_45px_-12px_rgba(0,0,0,0.9),0_0_24px_-6px_var(--org-accent)]"
    >
      {/* Subtle Top Scanline & Ambient Gradient */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at 50% 0%, ${organizer.accentColor}22 0%, transparent 65%)`,
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-60 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `linear-gradient(90deg, transparent, ${organizer.accentColor}, transparent)`,
        }}
        aria-hidden="true"
      />

      {/* GTA Corner HUD Brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 left-2.5 w-2.5 h-2.5 border-t-2 border-l-2 border-white/15 group-hover:border-[var(--org-accent)] transition-colors duration-300"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 right-2.5 w-2.5 h-2.5 border-t-2 border-r-2 border-white/15 group-hover:border-[var(--org-accent)] transition-colors duration-300"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 left-2.5 w-2.5 h-2.5 border-b-2 border-l-2 border-white/15 group-hover:border-[var(--org-accent)] transition-colors duration-300"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 right-2.5 w-2.5 h-2.5 border-b-2 border-r-2 border-white/15 group-hover:border-[var(--org-accent)] transition-colors duration-300"
      />

      {/* Dossier Header Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pb-3 sm:pb-4 border-b border-white/10">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.18em] sm:tracking-[0.2em] uppercase text-zinc-300">
          <span
            className="w-1.5 h-1.5 rounded-full md:animate-pulse shrink-0"
            style={{ backgroundColor: organizer.accentColor }}
          />
          {organizer.accreditedLabel}
        </span>
        <span className="font-mono text-[10px] font-bold tracking-[0.16em] uppercase text-zinc-400 sm:text-zinc-500 group-hover:text-[#fff9cb] transition-colors">
          {organizer.code}
        </span>
      </div>

      {/* Centered Portrait / Avatar + Identity */}
      <div className="relative z-10 flex flex-col items-center text-center pt-6 pb-4">
        <div className="relative mb-4">
          {/* Outer Neon Halo */}
          <div
            className="absolute -inset-1 rounded-full opacity-35 group-hover:opacity-90 blur-sm transition-opacity duration-300"
            style={{
              background: `linear-gradient(135deg, ${organizer.accentColor}, #fff9cb55)`,
            }}
            aria-hidden="true"
          />
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-white/20 group-hover:border-[var(--org-accent)] bg-[#141222] flex items-center justify-center transition-colors duration-300">
            {!imgError && organizer.image ? (
              <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-110">
                <img
                  src={organizer.image}
                  alt={`${organizer.name} — ${organizer.role}`}
                  loading="lazy"
                  decoding="async"
                  onError={() => setImgError(true)}
                  style={{
                    objectPosition: organizer.imagePosition || "50% 22%",
                    transform: `scale(${organizer.imageScale ?? 1})`,
                    transformOrigin: organizer.imagePosition || "50% 22%",
                  }}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <span className="font-anton text-2xl sm:text-3xl tracking-wider text-zinc-200 select-none">
                {organizer.initials}
              </span>
            )}
          </div>
          {/* Tenure Pill */}
          <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#131120] border border-white/15 font-mono text-[9px] font-bold tracking-widest text-[#fff9cb] whitespace-nowrap">
            {organizer.tenure}
          </span>
        </div>

        {/* Name */}
        <h3 className="font-anton text-xl sm:text-2xl tracking-wide uppercase text-white group-hover:text-[#fff9cb] transition-colors leading-tight mt-1">
          {organizer.name}
        </h3>

        {/* Designation */}
        <p
          className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] mt-1.5"
          style={{ color: organizer.accentColor }}
        >
          {organizer.role}
        </p>

        {/* Department Label */}
        <span className="font-inter text-[11px] text-zinc-400 mt-1">
          {organizer.department}
        </span>

        {/* Bio */}
        <p className="font-inter text-xs text-zinc-400 leading-relaxed mt-3">
          {organizer.bio}
        </p>
      </div>

      {/* Functional Contact Footer (Phone/WhatsApp for Tech Head & Co-Head) */}
      <div className="relative z-10 pt-4 border-t border-white/10 flex flex-col items-center gap-2.5 min-h-[68px] justify-center">
        {organizer.primaryContactUrl ? (
          <>
            <div className="flex items-center justify-center gap-2">
              <a
                href={organizer.primaryContactUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`WhatsApp chat with ${organizer.name} (${organizer.role})`}
                className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-[#091c15] hover:bg-[#0e2d22] border border-[#19b5a5]/45 hover:border-[#19b5a5] text-[#4ade80] hover:text-white font-mono text-xs font-bold uppercase tracking-wider shadow-[0_0_16px_rgba(25,181,165,0.16)] hover:shadow-[0_0_22px_rgba(74,222,128,0.3)] transition-all duration-200 cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{organizer.primaryContactLabel || "Chat"}</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-80" />
              </a>

              {telHref && (
                <a
                  href={telHref}
                  aria-label={`Call ${organizer.name} at ${organizer.phone}`}
                  title={`Call ${organizer.phone}`}
                  className="w-11 h-11 rounded-full bg-white/[0.04] hover:bg-[#05d9e8]/20 border border-white/15 hover:border-[#05d9e8]/60 text-zinc-300 hover:text-white flex items-center justify-center transition-colors shrink-0"
                >
                  <Phone className="w-4 h-4" />
                </a>
              )}
            </div>

            {organizer.phone && (
              <div className="flex items-center justify-center flex-wrap gap-x-1.5 font-mono text-[11px] tracking-wider text-zinc-400">
                <a
                  href={telHref}
                  className="hover:text-[#fff9cb] transition-colors py-1"
                >
                  {organizer.phone}
                </a>
                {organizer.altPhone && altTelHref && (
                  <>
                    <span className="text-zinc-600">/</span>
                    <a
                      href={altTelHref}
                      className="hover:text-[#fff9cb] transition-colors py-1"
                    >
                      {organizer.altPhone}
                    </a>
                  </>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.03] border border-white/10 text-zinc-400 font-mono text-[10px] font-bold uppercase tracking-[0.18em]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#fff9cb]/70" />
            <span>HWI Leadership • BVUDET-NM</span>
          </div>
        )}
      </div>
    </motion.article>
  );
};

export default OrganizerCard;
