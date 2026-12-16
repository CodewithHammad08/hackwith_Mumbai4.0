import { useRef } from "react";
import { Zap, Sparkles, MapPin } from "lucide-react";
import { useSmoothVideoScrub } from "../utils/useSmoothVideoScrub";

const FirstVideo = () => {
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
      className="first-vd-wrapper relative h-dvh w-full overflow-hidden bg-[#07060f] z-20 flex flex-col items-center justify-center pt-16 pb-6 px-4 gap-3.5 md:block md:p-0 md:bg-black"
    >
      {/* Mobile ambient Vice City neon glow backdrop so the portrait screen has zero dead black bars */}
      <div
        aria-hidden="true"
        className="md:hidden pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        <img
          src="/images/posters/output1-poster.webp"
          alt=""
          className="size-full object-cover object-[66%_center] scale-125 blur-2xl opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07060f]/85 via-[#07060f]/55 to-[#07060f]/95" />
      </div>

      {/* Top Chapter Badge (anchored cleanly above the 16:9 cinema viewport on mobile; top-left on desktop) */}
      <div className="relative z-30 pointer-events-none text-center md:text-left md:absolute md:top-24 md:left-14 max-w-full">
        <div className="comic-badge text-[9px] xs:text-[10px] sm:text-xs md:text-sm px-3 sm:px-3.5 py-1.5 uppercase font-black !inline-flex items-center gap-1.5 !bg-[#e63946] !text-white shadow-[3px_3px_0px_#fff9cb] max-w-full">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">STAGE 01 // ARENA COMMENCEMENT • HACK WITH INDIA</span>
        </div>
      </div>

      {/* Natural 16:9 cinema frame on mobile (0% character crop, 0% text obstruction); full-bleed on desktop */}
      <div className="relative z-20 w-full max-w-xl md:max-w-none aspect-video md:aspect-auto rounded-xl md:rounded-none overflow-hidden ring-1 ring-white/15 md:ring-0 shadow-[0_18px_50px_rgba(230,57,70,0.28)] md:shadow-none md:absolute md:inset-0 md:size-full bg-black">
        <video
          ref={videoRef}
          muted
          playsInline
          preload="metadata"
          poster="/images/posters/output1-poster.webp"
          src="/videos/output1.mp4"
          className="size-full object-cover first-vd will-change-transform"
        />
      </div>

      {/* Deep cinematic vignette overlay (desktop full-bleed contrast layer) */}
      <div className="hidden md:block absolute inset-0 pointer-events-none bg-gradient-to-t from-black/85 via-black/40 to-black/75 z-25" />

      {/* Hackathon Title Block (directly beneath video on mobile; centered overlay on desktop) */}
      <div className="relative z-30 flex flex-col items-center justify-center text-center px-1 sm:px-6 pointer-events-none select-none md:absolute md:inset-0">
        {/* Kicker Pill */}
        <div className="mb-1.5 sm:mb-3">
          <span className="comic-badge text-[10px] sm:text-xs md:text-sm px-3.5 py-1.5 uppercase font-black bg-[#ffd23f] text-black shadow-[3px_3px_0px_#000] !inline-flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-[#e63946] fill-[#e63946]" />
            36-HOUR NATIONAL LEVEL HACKATHON
          </span>
        </div>

        {/* Grand Bold Headline */}
        <h2 className="font-round-bold text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-black uppercase text-white tracking-tight leading-[0.92] drop-shadow-[0_8px_30px_rgba(0,0,0,0.95)] max-w-5xl">
          WHEN CODE MEETS <br />
          <span className="text-[#e63946] drop-shadow-[0_0_35px_rgba(230,57,70,0.85)]">
            PURE ADRENALINE
          </span>
        </h2>

        {/* Venue & Date Tagline */}
        <p className="text-[#fff9cb] text-xs sm:text-base md:text-xl font-round-bold uppercase font-extrabold tracking-widest mt-2 sm:mt-4 drop-shadow-[0_4px_15px_rgba(0,0,0,0.9)] max-w-3xl flex items-center justify-center gap-2 flex-wrap">
          <MapPin className="w-4 h-4 text-[#e63946] inline shrink-0" />
          <span>BVUDET NM CAMPUS, NAVI MUMBAI</span>
          <span className="text-white/60">•</span>
          <span>27 FEBRUARY 2027</span>
        </p>
      </div>
    </section>
  );
};

export default FirstVideo;
