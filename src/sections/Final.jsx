import { useRef } from "react";
import { useSmoothVideoScrub } from "../utils/useSmoothVideoScrub";

const Final = () => {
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
      className="final relative h-dvh w-full overflow-hidden bg-[#07060f] md:bg-black z-20 flex items-center justify-center px-3 md:px-0 md:block"
    >
      {/* Mobile ambient coastal sky glow backdrop behind 16:9 widescreen frame */}
      <div
        aria-hidden="true"
        className="md:hidden pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        <img
          src="/images/posters/output3-poster.webp"
          alt=""
          className="size-full object-cover object-center scale-125 blur-2xl opacity-55 brightness-75"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07060f]/80 via-[#07060f]/25 to-[#07060f]/90" />
      </div>

      {/* Preserves full 16:9 frame (both Lucia & partner visible) on mobile; full-bleed on desktop */}
      <div className="relative z-20 w-full max-w-xl md:max-w-none aspect-video md:aspect-auto rounded-2xl md:rounded-none overflow-hidden ring-1 ring-white/15 md:ring-0 shadow-[0_24px_80px_rgba(0,0,0,0.85)] md:shadow-none md:size-full bg-black">
        <video
          ref={videoRef}
          muted
          playsInline
          preload="metadata"
          poster="/images/posters/output3-poster.webp"
          src="/videos/output3.mp4"
          className="size-full object-cover object-center will-change-transform"
        />
      </div>
    </section>
  );
};

export default Final;
