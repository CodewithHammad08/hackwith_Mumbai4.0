import { useRef } from "react";
import { Users, Sparkles } from "lucide-react";
import { useSmoothVideoScrub } from "../utils/useSmoothVideoScrub";

const SecondVideo = () => {
  const videoRef = useRef(null);
  const containerRef = useRef(null);

  // Buttery-smooth hardware-accelerated scroll-scrubbed video with dynamic subject tracking on mobile
  useSmoothVideoScrub(videoRef, containerRef, {
    start: "top top",
    end: "+=140%",
    pin: true,
    scrub: 0.5,
    onProgress: (p) => {
      const video = videoRef.current;
      if (!video || typeof window === "undefined") return;
      if (window.innerWidth < 768) {
        // Track Jason & Lucia locked to the actual decoded video frame (58% -> 30%)
        const videoFrac = video.duration > 0 ? video.currentTime / video.duration : p;
        const xPos = 58 - Math.min(1, Math.max(0, videoFrac) * 1.25) * 28;
        video.style.objectPosition = `${xPos.toFixed(1)}% 16%`;
      } else if (video.style.objectPosition) {
        video.style.objectPosition = "";
      }
    },
  });

  return (
    <section ref={containerRef} className="lucia relative h-dvh w-full overflow-hidden bg-black z-20">
      <video 
        ref={videoRef}
        muted
        playsInline
        preload="metadata"
        poster="/images/posters/output2-poster.webp"
        src="/videos/output2.mp4"
        className="size-full object-cover [object-position:58%_16%] md:[object-position:50%_0%] second-vd will-change-transform"
      />

      {/* Deep cinematic vignette overlay (lower-weighted on mobile so Jason & Lucia stay clear above text) */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/95 via-black/45 to-black/50 md:from-black/85 md:via-black/40 md:to-black/75 z-25" />

      {/* Top Chapter Badge */}
      <div className="absolute top-16 md:top-24 left-3.5 right-3.5 sm:left-auto sm:right-8 md:right-14 z-30 pointer-events-none text-right">
        <div className="comic-badge text-[10px] sm:text-xs md:text-sm px-3 sm:px-3.5 py-1.5 uppercase font-black !inline-flex items-center gap-1.5 bg-[#ffd23f] text-black shadow-[3px_3px_0px_#000] max-w-full">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">STAGE 02 // ASSEMBLE THE SYNDICATE</span>
        </div>
      </div>

      {/* Prominent Lower-Half Overlay on Mobile / Center Overlay on Desktop */}
      <div className="absolute inset-0 flex flex-col items-center justify-end pb-7 sm:pb-10 md:justify-center md:pb-0 text-center px-3.5 sm:px-6 z-30 pointer-events-none select-none">
        
        {/* Kicker Pill */}
        <div className="mb-2 sm:mb-3">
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
        <p className="text-pink text-xs sm:text-base md:text-xl font-round-bold uppercase font-extrabold tracking-widest mt-3 sm:mt-4 drop-shadow-[0_4px_15px_rgba(0,0,0,0.9)] max-w-3xl">
          CROSS-COLLEGE SQUADS WELCOME • BUILD FAST • SHIP FASTER
        </p>

        {/* Tech Domain Pills */}
        <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap mt-4 sm:mt-6 max-w-4xl">
          <span className="bg-black/85 backdrop-blur-md border border-white/20 text-[#fff9cb] px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs md:text-sm font-bold shadow-lg">
            🤖 AI & AGENTIC SYSTEMS
          </span>
          <span className="bg-black/85 backdrop-blur-md border border-white/20 text-white px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs md:text-sm font-bold shadow-lg">
            ⚡ FULL-STACK WEB & APPS
          </span>
          <span className="bg-black/85 backdrop-blur-md border border-white/20 text-cyan-300 px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs md:text-sm font-bold shadow-lg">
            🛡️ CLOUD & CYBERSECURITY
          </span>
          <span className="bg-black/85 backdrop-blur-md border border-white/20 text-[#ffb0c4] px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs md:text-sm font-bold shadow-lg">
            ⛓️ WEB3 & OPEN INNOVATION
          </span>
        </div>

        {/* Bottom Tagline */}
        <p className="text-neutral-300 text-[10px] sm:text-xs font-mono uppercase tracking-widest mt-4 drop-shadow-md">
          ★ EXPERT MENTORSHIP • OFFLINE – ON CAMPUS ARENA
        </p>
      </div>
    </section>
  );
};

export default SecondVideo;
