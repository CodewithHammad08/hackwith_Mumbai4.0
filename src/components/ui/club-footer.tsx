import React from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Radio,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { GithubIcon, InstagramIcon, LinkedinIcon } from "./brand-icons";
import {
  CLUB_FOOTER_DATA,
  CLUB_QUICK_NAV,
  ORGANIZER_DIRECTORY,
} from "../../constants/clubFooterData";
import { OrganizerCard } from "./organizer-card";

export interface ClubFooterProps {
  onOpenRegister?: (tier?: string) => void;
  onOpenSponsors?: () => void;
}

export const ClubFooter: React.FC<ClubFooterProps> = ({
  onOpenRegister,
  onOpenSponsors,
}) => {
  const handleSmoothNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (href === "/sponsors" || href === "/sponsor") {
      if (onOpenSponsors) {
        e.preventDefault();
        onOpenSponsors();
      }
      return;
    }
    if (!href.startsWith("#")) return;
    const targetEl = document.querySelector(href);
    if (!targetEl) return;
    e.preventDefault();

    const win = window as unknown as {
      lenis?: {
        scrollTo?: (
          target: Element,
          opts?: { offset?: number; duration?: number }
        ) => void;
      };
    };

    if (win.lenis?.scrollTo) {
      win.lenis.scrollTo(targetEl, { offset: -75, duration: 1.35 });
    } else {
      targetEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer
      id="footer"
      className="final-message relative w-full bg-[#06050b] text-white border-t-2 border-black overflow-hidden pointer-events-auto z-30"
    >
      {/* Top Neon Hairline Divider */}
      <div
        aria-hidden="true"
        className="w-full h-[2px] bg-gradient-to-r from-transparent via-[#e63946] to-transparent opacity-80"
      />

      {/* Subtle Ambient GTA Crimson + Cyan Radial Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-full max-w-[900px] h-[420px] bg-[radial-gradient(ellipse_at_center,rgba(230,57,70,0.14)_0%,rgba(255,61,139,0.06)_40%,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 w-full max-w-[520px] h-[360px] bg-[radial-gradient(circle_at_bottom_right,rgba(5,217,232,0.07)_0%,transparent_65%)]"
      />

      {/* ─────────────────────────────────────────────────────────────
          1. ORGANIZER DIRECTORY — 2026–27 CORE LEADERSHIP
      ───────────────────────────────────────────────────────────── */}
      <section
        id="organizers"
        aria-label="Chapter Organizers and Core Leadership"
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 md:px-12 pt-24 sm:pt-24 pb-16 sm:pb-20"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#fff9cb] text-black border-2 border-black shadow-[3px_3px_0px_#e63946] mb-3">
              <ShieldCheck className="w-3.5 h-3.5 text-[#e63946]" />
              <span className="font-mono text-[10px] sm:text-[11px] font-black uppercase tracking-[0.22em]">
                CHAPTER COMMAND // 2026–27 TENURE
              </span>
            </div>

            <h2 className="d text-3xl sm:text-5xl md:text-6xl tracking-tight text-white">
              MEET THE <span className="g">CORE</span>
            </h2>
            <p className="font-inter text-xs sm:text-sm text-zinc-400 mt-2 max-w-xl leading-relaxed">
              The 2026–27 President and Vice-President leading HackWithIndia
              BVUDET-NM and powering Hack With Mumbai 4.0.
            </p>
          </div>

          <a
            href={`${CLUB_FOOTER_DATA.chapterPortalUrl}/team`}
            target="_blank"
            rel="noopener noreferrer"
            className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-[#e63946]/15 border border-white/15 hover:border-[#e63946] text-[#fff9cb] font-mono text-[11px] font-bold uppercase tracking-wider transition-all duration-200"
          >
            <Terminal className="w-3.5 h-3.5 text-[#e63946]" />
            <span>Full Chapter Roster</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </motion.div>

        {/* 2-Card Organizer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 max-w-4xl mx-auto">
          {ORGANIZER_DIRECTORY.map((organizer, idx) => (
            <OrganizerCard key={organizer.id} organizer={organizer} index={idx} />
          ))}
        </div>
      </section>

      {/* Hairline Section Separator */}
      <div
        aria-hidden="true"
        className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12"
      >
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. GTA V-INSPIRED CLUB FOOTER BODY
      ───────────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 md:px-12 pt-14 sm:pt-16 pb-12"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand, Club Intro & Mission (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#e63946]/70 bg-[#141222] shadow-[0_0_24px_rgba(230,57,70,0.35)] shrink-0">
                <img
                  src={CLUB_FOOTER_DATA.logo}
                  alt="HackWithIndia BVUDET-NM Chapter logo"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h3 className="font-anton text-2xl sm:text-3xl tracking-wide text-white leading-none">
                  {CLUB_FOOTER_DATA.brandName}
                </h3>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#ff3d8b]">
                    {CLUB_FOOTER_DATA.chapterName}
                  </span>
                  <span className="text-zinc-600">•</span>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#fff9cb]">
                    {CLUB_FOOTER_DATA.tagline}
                  </span>
                </div>
              </div>
            </div>

            <p className="font-inter text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {CLUB_FOOTER_DATA.introduction}
            </p>

            {/* Mission Dossier Box */}
            <div className="rounded-xl bg-[#0e0c18] border border-white/10 p-4 relative overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute left-0 top-0 bottom-0 w-1 bg-[#e63946]"
              />
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#fff9cb] block mb-1">
                CHAPTER MISSION // BUILD OVER NOISE
              </span>
              <p className="font-inter text-xs text-zinc-400 leading-relaxed">
                {CLUB_FOOTER_DATA.mission}
              </p>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenRegister?.("team")}
                className="comic-box bg-[#e63946] hover:bg-[#d62839] text-white px-5 py-2.5 font-inter text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer shadow-[4px_4px_0px_#fff9cb] hover:-translate-y-0.5 active:translate-y-0 transition-transform"
              >
                <span>Register Squad on Unstop</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>

              <a
                href={CLUB_FOOTER_DATA.socials.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-lg bg-[#091c15] hover:bg-[#0f2c21] border border-[#19b5a5]/45 hover:border-[#19b5a5] text-[#4ade80] hover:text-white font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Community</span>
              </a>
            </div>
          </div>

          {/* Quick Navigation (3 cols) */}
          <div className="lg:col-span-3">
            <div className="flex items-center gap-2 mb-4">
              <Compass className="w-4 h-4 text-[#05d9e8]" />
              <h4 className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-[#fff9cb]">
                QUICK NAVIGATION
              </h4>
            </div>

            <nav aria-label="Footer quick navigation">
              <ul className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                {CLUB_QUICK_NAV.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(e) => handleSmoothNav(e, item.href)}
                      className="group flex items-center justify-between min-h-[40px] py-2 px-2.5 -mx-2.5 rounded-lg hover:bg-white/[0.04] text-zinc-400 hover:text-white transition-colors"
                    >
                      <span className="flex items-center gap-2.5 font-inter text-xs sm:text-sm">
                        <span className="font-mono text-[10px] text-zinc-600 group-hover:text-[#e63946] transition-colors">
                          {item.sector}
                        </span>
                        <span>{item.label}</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 text-[#fff9cb] transition-all" />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Contact, HQ Location & Official Channels (4 cols) */}
          <div className="lg:col-span-4 space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="w-4 h-4 text-[#e63946]" />
                <h4 className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-[#fff9cb]">
                  CHAPTER HQ &amp; CONTACT
                </h4>
              </div>

              <div className="rounded-xl bg-[#0b0a13] border border-white/10 p-4 space-y-3">
                <p className="font-inter text-xs text-zinc-300 leading-relaxed">
                  {CLUB_FOOTER_DATA.campusAddress}
                </p>

                <a
                  href={`mailto:${CLUB_FOOTER_DATA.email}`}
                  className="inline-flex items-center gap-2 font-mono text-xs text-[#fff9cb] hover:text-[#ff3d8b] transition-colors break-all"
                >
                  <Mail className="w-3.5 h-3.5 text-[#e63946] shrink-0" />
                  <span>{CLUB_FOOTER_DATA.email}</span>
                </a>

                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={CLUB_FOOTER_DATA.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#05d9e8] hover:text-white transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Open Arena Map</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <a
                    href={CLUB_FOOTER_DATA.chapterPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#fff9cb] hover:text-[#ff3d8b] transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>HWI Chapter Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            {/* Social Channels Grid */}
            <div>
              <h4 className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-zinc-400 mb-3">
                OFFICIAL CHANNELS
              </h4>
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={CLUB_FOOTER_DATA.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.03] hover:bg-[#ff3d8b]/15 border border-white/10 hover:border-[#ff3d8b]/60 text-zinc-300 hover:text-white transition-all"
                >
                  <InstagramIcon className="w-4 h-4 text-[#ff3d8b] shrink-0" />
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
                    Instagram
                  </span>
                </a>

                <a
                  href={CLUB_FOOTER_DATA.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.03] hover:bg-[#05d9e8]/15 border border-white/10 hover:border-[#05d9e8]/60 text-zinc-300 hover:text-white transition-all"
                >
                  <LinkedinIcon className="w-4 h-4 text-[#05d9e8] shrink-0" />
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
                    LinkedIn
                  </span>
                </a>

                <a
                  href={CLUB_FOOTER_DATA.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.03] hover:bg-[#fff9cb]/15 border border-white/10 hover:border-[#fff9cb]/60 text-zinc-300 hover:text-[#fff9cb] transition-all"
                >
                  <GithubIcon className="w-4 h-4 text-[#fff9cb] shrink-0" />
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
                    GitHub
                  </span>
                </a>

                <a
                  href={CLUB_FOOTER_DATA.socials.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.03] hover:bg-[#19b5a5]/15 border border-white/10 hover:border-[#19b5a5]/60 text-zinc-300 hover:text-[#4ade80] transition-all"
                >
                  <MessageCircle className="w-4 h-4 text-[#4ade80] shrink-0" />
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
                    WhatsApp
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ─────────────────────────────────────────────────────────────
          3. CINEMATIC CLOSING CREDITS — END OF TRANSMISSION
      ───────────────────────────────────────────────────────────── */}
      <div className="relative z-10 border-t border-white/10 bg-[#040308]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-10 sm:py-12 flex flex-col items-center text-center gap-5">
          <div className="inline-flex items-center gap-2.5 text-zinc-400">
            <Radio className="w-3.5 h-3.5 text-[#e63946] animate-pulse" />
            <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-zinc-500">
              HACK WITH MUMBAI 4.0 // SIGNAL CLOSING
            </span>
          </div>

          <p className="font-mono text-xs xs:text-sm sm:text-base md:text-lg font-bold uppercase tracking-[0.26em] xs:tracking-[0.38em] sm:tracking-[0.6em] text-zinc-300 select-none pl-[0.26em] xs:pl-[0.38em] sm:pl-[0.6em]">
            END OF TRANSMISSION
          </p>

          {/* Compact Social Icon Row */}
          <div className="flex items-center justify-center gap-2 sm:gap-3 text-zinc-500">
            <a
              href={CLUB_FOOTER_DATA.socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="HackWithIndia BVUDET-NM Instagram"
              className="p-2.5 rounded-full hover:text-[#ff3d8b] transition-colors"
            >
              <InstagramIcon className="w-4 h-4" />
            </a>
            <a
              href={CLUB_FOOTER_DATA.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="HackWithIndia BVUDET-NM LinkedIn"
              className="p-2.5 rounded-full hover:text-[#05d9e8] transition-colors"
            >
              <LinkedinIcon className="w-4 h-4" />
            </a>
            <a
              href={CLUB_FOOTER_DATA.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Hack With Mumbai 4.0 GitHub"
              className="p-2.5 rounded-full hover:text-[#fff9cb] transition-colors"
            >
              <GithubIcon className="w-4 h-4" />
            </a>
            <a
              href={CLUB_FOOTER_DATA.socials.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="HackWithIndia BVUDET-NM WhatsApp Community"
              className="p-2.5 rounded-full hover:text-[#4ade80] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 font-mono text-[10px] tracking-[0.18em] uppercase text-zinc-600 pt-2">
            <span>{CLUB_FOOTER_DATA.copyright}</span>
            <span className="hidden sm:inline text-zinc-700">|</span>
            <span className="text-zinc-500">BVUDET NAVI MUMBAI • SECTOR 03</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default ClubFooter;
