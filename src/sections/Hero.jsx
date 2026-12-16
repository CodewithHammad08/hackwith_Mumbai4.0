import gsap from "gsap";
import { useGSAP } from "@gsap/react";

import { useMaskSettings } from '../constants';

const Hero = () => {
  const { initialMaskPos, initialMaskSize, maskPos, maskSize } = useMaskSettings();

  useGSAP(() => {
    // 1. Initial visual states — ensure base cover is 100% visible at rest
    gsap.set('.hero-base-cover', { opacity: 1 });
    gsap.set('.mask-wrapper', {
      maskPosition: initialMaskPos,
      maskSize: initialMaskSize,
      opacity: 0,
    });
    gsap.set('.overlay-logo', { opacity: 0, scale: 1 });
    gsap.set('.hwi-reveal-logo', { opacity: 0, scale: 0.72 });

    // 2. Signature scroll-driven GTA zoom animation timeline (snappier pin on mobile)
    const mm = gsap.matchMedia();
    mm.add(
      {
        isMobile: '(max-width: 767px)',
        isDesktop: '(min-width: 768px)',
      },
      (context) => {
        const { isMobile } = context.conditions;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: '.hero-section',
            start: 'top top',
            scrub: isMobile ? 0.9 : 1.5,
            end: isMobile ? '+=110%' : '+=165%',
            pin: true,
          },
        });

        tl
          // Step 1: Smoothly fade out title logo and teaser badge while subtly scaling the background
          .to('.fade-out', { opacity: 0, duration: 0.5, ease: 'power1.inOut' })
          .to('.scale-out', { scale: 1.06, duration: 1, ease: 'power1.inOut' }, '<')

          // Step 2: Seamlessly crossfade into the masked GTA cutout layer
          .to('.hero-base-cover', { opacity: 0, duration: 0.4, ease: 'power1.inOut' }, '<+=0.2')
          .to('.mask-wrapper', { opacity: 1, duration: 0.4, ease: 'power1.inOut' }, '<')

          // Step 3: Camera zooms through the text cutout down to the GTA logo silhouette
          .to(
            '.mask-wrapper',
            {
              maskSize,
              maskPosition: maskPos,
              duration: 1.0,
              ease: 'power1.inOut',
            },
            '<+=0.1'
          )

          // Step 4: Reveal the GTA overlay logo after mask zoom finishes
          .to('.mask-wrapper', { opacity: 0, duration: 0.3 })
          .to('.overlay-logo', { opacity: 1, duration: 0.3, ease: 'power1.inOut' }, '<')

          // Step 5: Morph/change from the GTA logo into the Hack With India logo and hold briefly
          .to('.overlay-logo', { opacity: 0, scale: 0.85, duration: 0.45, ease: 'power2.inOut' })
          .to('.hwi-reveal-logo', { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.4)' }, '<+=0.15')
          .to({}, { duration: 0.35 });
      }
    );

    return () => mm.revert();
  }, [initialMaskPos, initialMaskSize, maskPos, maskSize]);

  return (
    <section id="hero" className="hero-section">
      {/* Mobile ambient Miami sky/dock backdrop so letterboxed framing never hits raw black bars */}
      <div
        aria-hidden="true"
        className="md:hidden fade-out pointer-events-none absolute inset-0 overflow-hidden"
      >
        <img
          src="/images/hero-bg.webp"
          alt=""
          className="size-full object-cover object-[47%_30%] scale-125 blur-2xl opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07060f]/55 via-transparent to-[#07060f]/80" />
      </div>

      {/* 1. Base Cover Layer — 100% visible at rest (Scroll 0) */}
      <div className="w-full h-[76dvh] sm:h-[80dvh] md:h-full md:size-full absolute top-1/2 -translate-y-1/2 md:translate-y-0 md:inset-0 hero-base-cover pointer-events-none overflow-hidden">
        <img src="/images/hero-bg.webp" alt="background" className="size-full object-cover scale-out" />
        <img src="/images/hero-text.webp" alt="hero-logo" className="title-logo fade-out" />
        <div
          aria-hidden="true"
          className="md:hidden pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#456484]/75 via-[#456484]/25 to-transparent"
        />
        <div
          aria-hidden="true"
          className="md:hidden pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#120d18]/85 via-[#120d18]/30 to-transparent"
        />
      </div>

      {/* Hackathon Registration teaser badge */}
      <div className="trailer-logo fade-out text-center z-20 pointer-events-none">
        <div className="comic-badge text-xs px-3 py-1 font-black cursor-pointer shadow-[4px_4px_0px_#000]">
          ⚡ HACK WITH MUMBAI 4.0 ⚡
        </div>
      </div>

      {/* 2. Scroll-driven GTA Mask Cutout Layer */}
      <div className="w-full h-[76dvh] sm:h-[80dvh] md:h-full md:size-full absolute top-1/2 -translate-y-1/2 md:translate-y-0 md:inset-0 mask-wrapper pointer-events-none">
        <img src="/images/hero-bg.webp" alt="background" className="size-full object-cover scale-out" />
      </div>

      {/* 3. Overlay Logo -> Changes to HWI Logo at end of GTA scroll reveal */}
      <div className="fake-logo-wrapper pointer-events-none flex items-center justify-center">
        <img src="/images/big-hero-text.svg" alt="Hack With Mumbai" className="overlay-logo" />

        <div className="hwi-reveal-logo absolute inset-0 flex items-center justify-center opacity-0">
          <img
            src="/images/hackwithindia-bvudet-logo.png"
            alt="Hack With India - BVUDET Navi Mumbai"
            className="w-44 h-44 sm:w-52 sm:h-52 md:w-60 md:h-60 object-contain rounded-full drop-shadow-[0_0_38px_rgba(230,26,86,0.75)]"
          />
        </div>
      </div>
    </section>
  );
};

export default Hero;
