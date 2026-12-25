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
    <section ref={containerRef} className="final relative h-dvh w-full overflow-hidden bg-black z-20">
      <div className="w-full h-full flex items-center justify-center md:block">
        <video 
          ref={videoRef}
          muted
          playsInline
          preload="metadata"
          poster="/images/posters/output3-poster.webp"
          src="/videos/output3.mp4"
          className="w-full aspect-video md:aspect-auto md:size-full object-contain md:object-cover object-center will-change-transform max-md:[mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)] max-md:[-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)]"
        />
      </div>
    </section>
  );
};

export default Final;
