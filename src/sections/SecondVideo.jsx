import { useRef } from "react";
import { Users, Sparkles } from "lucide-react";
import { useSmoothVideoScrub } from "../utils/useSmoothVideoScrub";

const SecondVideo = () => {
  const videoRef = useRef(null);
  const containerRef = useRef(null);

  // Buttery-smooth hardware-accelerated scroll-scrubbed video
  useSmoothVideoScrub(videoRef, containerRef, {
    start: "top top",
    end: "+=140%",
    pin: true,
    scrub: 0.5,
  });

  return (
    <section
      ref={containerRef}
      className="lucia relative h-dvh w-full overflow-hidden bg-[#07060f] z-20 flex flex-col items-center justify-center pt-16 pb-5 px-4 gap-3 md:block md:p-0 md:bg-black"
    >
      {/* Mobile ambient boardwalk neon glow backdrop */}
      <div
        aria-hidden="true"
        className="md:hidden pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        <img
          src="/images/posters/output2-poster.webp"
          alt=""
          className="size-full object-cover object-center scale-125 blur-2xl opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07060f]/85 via-[#07060f]/55 to-[#07060f]/95" />
      </div>

      {/* Top Chapter Badge (anchored cleanly above the 16:9 cinema viewport on mobile; top-right on desktop) */}
      <div className="relative z-30 pointer-events-none text-center md:text-right md:absolute md:top-24 md:right-14 max-w-full">
        <div className="comic-badge text-[9px] xs:text-[10px] sm:text-xs md:text-sm px-3 sm:px-3.5 py-1.5 uppercase font-black !inline-flex items-center gap-1.5 bg-[#ffd23f] text-black shadow-[3px_3px_0px_#000] max-w-full">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">STAGE 02 // ASSEMBLE THE SYNDICATE</span>
        </div>
      </div>

      {/* Natural 16:9 cinema frame on mobile (preserves Jason & Lucia across full camera pan); full-bleed on desktop */}
      <div className="relative z-20 w-full max-w-xl md:max-w-none aspect-video md:aspect-auto rounded-xl md:rounded-none overflow-hidden ring-1 ring-white/15 md:ring-0 shadow-[0_18px_50px_rgba(255,210,63,0.22)] md:shadow-none md:absolute md:inset-0 md:size-full bg-black">
        <video
          ref={videoRef}
          muted
          playsInline
          preload="metadata"
          poster="/images/posters/output2-poster.webp"
          src="/videos/output2.mp4"
          className="size-full object-cover object-center md:[object-position:15%_0%] second-vd will-change-transform"
        />
      </div>

      {/* Deep cinematic vignette overlay (desktop full-bleed contrast layer) */}
      <div className="hidden md:block absolute inset-0 pointer-events-none bg-gradient-to-t from-black/85 via-black/40 to-black/75 z-25" />

      {/* Syndicate Details Block (directly beneath video on mobile; centered overlay on desktop) */}
      <div className="relative z-30 flex flex-col items-center justify-center text-center px-1 sm:px-6 pointer-events-none select-none md:absolute md:inset-0">
        {/* Kicker Pill */}
        <div className="mb-1.5 sm:mb-3">
          <span className="comic-badge text-[10px] sm:text-xs md:text-sm px-3.5 py-1.5 uppercase font-black !bg-[#e63946] !text-white shadow-[3px_3px_0px_#000] !inline-flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#fff9cb]" />
            SQUAD FORMATION PROTOCOL (2–4 MEMBERS)
          </span>
        </div>

        {/* Grand Bold Headline */}
        <h2 className="font-round-bold text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-black uppercase text-white tracking-tight leading-[0.92] drop-shadow-[0_8px_30px_rgba(0,0,0,0.95)] max-w-5xl">
          2 TO 4 MINDS. <br />
          <span className="text-[#ffd23f] drop-shadow-[0_0_35px_rgba(255,210,63,0.85)]">
            ONE SHARED VISION.
          </span>
        </h2>

        {/* Tagline */}
        <p className="text-pink text-xs sm:text-base md:text-xl font-round-bold uppercase font-extrabold tracking-widest mt-2 sm:mt-4 drop-shadow-[0_4px_15px_rgba(0,0,0,0.9)] max-w-3xl">
          CROSS-COLLEGE SQUADS WELCOME • BUILD FAST • SHIP FASTER
        </p>

        {/* Tech Domain Pills */}
        <div className="flex items-center justify-center gap-1.5 sm:gap-3 flex-wrap mt-3 sm:mt-6 max-w-4xl">
          <span className="bg-black/85 backdrop-blur-md border border-white/20 text-[#fff9cb] px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[10px] sm:text-xs md:text-sm font-bold shadow-lg">
            🤖 AI & AGENTIC SYSTEMS
          </span>
          <span className="bg-black/85 backdrop-blur-md border border-white/20 text-white px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[10px] sm:text-xs md:text-sm font-bold shadow-lg">
            ⚡ FULL-STACK WEB & APPS
          </span>
          <span className="bg-black/85 backdrop-blur-md border border-white/20 text-cyan-300 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[10px] sm:text-xs md:text-sm font-bold shadow-lg">
            🛡️ CLOUD & CYBERSECURITY
          </span>
          <span className="bg-black/85 backdrop-blur-md border border-white/20 text-[#ffb0c4] px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[10px] sm:text-xs md:text-sm font-bold shadow-lg">
            ⛓️ WEB3 & OPEN INNOVATION
          </span>
        </div>

        {/* Bottom Tagline */}
        <p className="text-neutral-300 text-[10px] sm:text-xs font-mono uppercase tracking-widest mt-2.5 sm:mt-4 drop-shadow-md">
          ★ 1-ON-1 INDUSTRY MENTORSHIP • 24/7 DEDICATED WAR ROOMS
        </p>
      </div>
    </section>
  );
};

export default SecondVideo;
