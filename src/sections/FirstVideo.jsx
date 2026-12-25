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
    <section ref={containerRef} className="first-vd-wrapper relative h-dvh w-full overflow-hidden bg-black z-20">
      {/* Subtle atmospheric dusk glow for mobile portrait letterbox area (zero duplicate faces) */}
      <div
        aria-hidden="true"
        className="md:hidden absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 95% 50% at 50% 44%, rgba(168,36,78,0.28) 0%, rgba(18,10,24,0.8) 58%, #040308 100%)",
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center pb-14 md:pb-0 md:block">
        <video 
          ref={videoRef}
          muted
          playsInline
          preload="metadata"
          poster="/images/posters/output1-poster.webp"
          src="/videos/output1.mp4"
          className="w-full aspect-video md:aspect-auto md:size-full object-contain md:object-cover first-vd will-change-transform max-md:[mask-image:linear-gradient(to_bottom,transparent_0%,black_12%,black_88%,transparent_100%)] max-md:[-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_12%,black_88%,transparent_100%)]"
        />
      </div>

      {/* Deep cinematic vignette overlay (bottom-weighted on mobile so Jason & Lucia's faces stay unobstructed) */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/95 via-black/30 to-black/55 md:from-black/85 md:via-black/40 md:to-black/75 z-25" />

      {/* Top Chapter Badge */}
      <div className="absolute top-16 md:top-24 left-3.5 right-3.5 sm:left-8 sm:right-auto md:left-14 z-30 pointer-events-none">
        <div className="comic-badge text-[10px] sm:text-xs md:text-sm px-3 sm:px-3.5 py-1.5 uppercase font-black !inline-flex items-center gap-1.5 !bg-[#e63946] !text-white shadow-[3px_3px_0px_#fff9cb] max-w-full">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate sm:overflow-visible sm:whitespace-normal">STAGE 01 // ARENA COMMENCEMENT • HACK WITH INDIA</span>
        </div>
      </div>

      {/* Prominent Lower-Third Overlay on Mobile / Center Overlay on Desktop */}
      <div className="absolute inset-0 flex flex-col items-center justify-end pb-8 sm:pb-12 md:justify-center md:pb-0 text-center px-4 sm:px-6 z-30 pointer-events-none select-none">
        
        {/* Kicker Pill */}
        <div className="mb-2 sm:mb-3">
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
        <p className="text-[#fff9cb] text-xs sm:text-base md:text-xl font-round-bold uppercase font-extrabold tracking-widest mt-3 sm:mt-4 drop-shadow-[0_4px_15px_rgba(0,0,0,0.9)] max-w-3xl flex items-center justify-center gap-2 flex-wrap">
          <MapPin className="w-4 h-4 text-[#e63946] inline shrink-0" />
          <span>BVUDET, NAVI MUMBAI</span>
          <span className="text-white/60">•</span>
          <span>27–28 FEBRUARY 2027</span>
        </p>
      </div>
    </section>
  );
};

export default FirstVideo;
