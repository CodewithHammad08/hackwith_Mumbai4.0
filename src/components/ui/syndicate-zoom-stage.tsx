import { useRef, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/all";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

export interface SyndicateZoomStageProps {
  sectionRef: RefObject<HTMLElement | null>;
  photoBoxRef: RefObject<HTMLElement | null>;
  photoImgRef: RefObject<HTMLImageElement | null>;
  imageSrc: string;
  imageAlt: string;
  nextSectionSelector?: string;
}

interface StartMetrics {
  x: number;
  y: number;
  width: number;
  height: number;
  anchorOffset: number;
}

const DEFAULT_METRICS: StartMetrics = {
  x: 0,
  y: 0,
  width: 320,
  height: 240,
  anchorOffset: 400,
};

/**
 * Scroll-driven full-viewport zoom & parallax transition for the final
 * Syndicate photograph, pinning smoothly at peak zoom and handing off
 * seamlessly into the subsequent website section.
 */
export const SyndicateZoomStage = ({
  sectionRef,
  photoBoxRef,
  photoImgRef,
  imageSrc,
  imageAlt,
  nextSectionSelector = "#timeline",
}: SyndicateZoomStageProps) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const handoffParallaxRef = useRef<HTMLDivElement>(null);
  const stageImgRef = useRef<HTMLImageElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const handoffScrimRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const photoBox = photoBoxRef.current;
      const photoImg = photoImgRef.current;
      const overlay = overlayRef.current;
      const frame = frameRef.current;
      const handoffParallax = handoffParallaxRef.current;
      const stageImg = stageImgRef.current;
      const vignette = vignetteRef.current;
      const scrim = scrimRef.current;
      const handoffScrim = handoffScrimRef.current;

      if (
        !section ||
        !photoBox ||
        !photoImg ||
        !overlay ||
        !frame ||
        !handoffParallax ||
        !stageImg ||
        !vignette ||
        !scrim ||
        !handoffScrim
      ) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          isMobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
          reduced: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const conditions = context.conditions as {
            isDesktop?: boolean;
            isMobile?: boolean;
            reduced?: boolean;
          };

          if (conditions.reduced) {
            gsap.set(overlay, { autoAlpha: 0 });
            gsap.set(photoBox, { autoAlpha: 1 });
            return;
          }

          const isDesktop = Boolean(conditions.isDesktop);
          const bgImgBox = section.querySelector<HTMLElement>(".img-box");
          const contentCol = section.querySelector<HTMLElement>(".lucia-life-content");
          const siblingContentNodes = contentCol
            ? Array.from(contentCol.children).filter((child) => child !== photoBox)
            : [];
          const recessTargets: HTMLElement[] = [
            ...(bgImgBox ? [bgImgBox] : []),
            ...siblingContentNodes.filter((el): el is HTMLElement => el instanceof HTMLElement),
          ];

          const getViewportSize = () => ({
            width: overlay.offsetWidth || document.documentElement.clientWidth || window.innerWidth,
            height: overlay.offsetHeight || window.innerHeight,
          });

          const getMetrics = (): StartMetrics => {
            const secRect = section.getBoundingClientRect();
            const picRect = photoBox.getBoundingClientRect();
            const { height: vh } = getViewportSize();

            if (!picRect.width || !picRect.height) {
              return DEFAULT_METRICS;
            }

            const rawAnchor = picRect.top + picRect.height / 2 - secRect.top;
            const anchorOffset = Math.max(0, rawAnchor);
            const startY = vh / 2 - picRect.height / 2;

            return {
              x: picRect.left,
              y: startY,
              width: picRect.width,
              height: picRect.height,
              anchorOffset,
            };
          };

          // Ensure initial visibility rests cleanly on the original in-flow photo
          gsap.set(overlay, { autoAlpha: 0 });
          gsap.set(photoBox, { autoAlpha: 1 });
          gsap.set(handoffParallax, { scale: 1, yPercent: 0 });
          gsap.set(handoffScrim, { opacity: 0 });

          // 1. Pre-pin approach depth: arrives at exact scale 1 / yPercent 0 at pin start
          gsap.fromTo(
            photoImg,
            { scale: isDesktop ? 1.1 : 1.07, yPercent: -4 },
            {
              scale: 1,
              yPercent: 0,
              ease: "none",
              scrollTrigger: {
                trigger: photoBox,
                start: "top 95%",
                end: "center center",
                scrub: true,
                invalidateOnRefresh: true,
              },
            }
          );

          // 2. Pinned full-viewport zoom & depth timeline (0 -> 1)
          const zoomTl = gsap.timeline({ paused: true });

          zoomTl
            .fromTo(
              frame,
              {
                x: () => getMetrics().x,
                y: () => getMetrics().y,
                width: () => getMetrics().width,
                height: () => getMetrics().height,
              },
              {
                x: 0,
                y: 0,
                width: () => getViewportSize().width,
                height: () => getViewportSize().height,
                ease: "power2.inOut",
                duration: 0.72,
              },
              0
            )
            .fromTo(
              stageImg,
              {
                scale: 1,
                yPercent: 0,
                objectPosition: "50% 50%",
              },
              {
                scale: isDesktop ? 1.2 : 1.15,
                yPercent: -1.5,
                objectPosition: isDesktop ? "50% 38%" : "50% 32%",
                ease: "power2.out",
                duration: 0.72,
              },
              0
            )
            .fromTo(
              vignette,
              { opacity: 0 },
              { opacity: 0.72, ease: "power1.inOut", duration: 0.68 },
              0.08
            );

          if (recessTargets.length > 0) {
            zoomTl.fromTo(
              recessTargets,
              { opacity: 1, scale: 1, y: 0 },
              {
                opacity: 0.1,
                scale: 0.94,
                y: -26,
                ease: "power1.out",
                duration: 0.5,
              },
              0
            );
          }

          // Peak breath & dark atmospheric prep before next-section reveal
          zoomTl
            .to(
              stageImg,
              {
                scale: isDesktop ? 1.26 : 1.21,
                yPercent: -3,
                ease: "none",
                duration: 0.28,
              },
              0.72
            )
            .fromTo(
              scrim,
              { opacity: 0 },
              { opacity: 0.36, ease: "none", duration: 0.28 },
              0.72
            );

          let zoomST: ScrollTrigger | null = null;
          let handoffST: ScrollTrigger | null = null;

          const syncStageVisibility = () => {
            const zoomProgress = zoomTl.progress();
            const handoffProgress = handoffST ? handoffST.progress : 0;
            const shouldShowPortal = zoomProgress > 0.001 && handoffProgress < 0.999;

            gsap.set(overlay, { autoAlpha: shouldShowPortal ? 1 : 0 });
            gsap.set(photoBox, { autoAlpha: zoomProgress > 0.001 ? 0 : 1 });
          };

          zoomST = ScrollTrigger.create({
            id: "syndicate-final-photo-zoom",
            trigger: section,
            start: () => `top+=${Math.round(getMetrics().anchorOffset)} center`,
            end: () => `+=${Math.round(getViewportSize().height * (isDesktop ? 1.45 : 1.15))}`,
            pin: true,
            pinSpacing: true,
            scrub: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            animation: zoomTl,
            onUpdate: syncStageVisibility,
            onRefresh: syncStageVisibility,
          });

          // 3. Separate non-conflicting handoff layers while next section wipes upward over viewport
          const nextEl = document.querySelector<HTMLElement>(nextSectionSelector);
          if (nextEl) {
            const handoffTl = gsap.timeline({ paused: true });

            handoffTl
              .fromTo(
                handoffParallax,
                { scale: 1, yPercent: 0 },
                { scale: 1.08, yPercent: -6, ease: "none", duration: 1, immediateRender: false },
                0
              )
              .fromTo(
                handoffScrim,
                { opacity: 0 },
                { opacity: 0.85, ease: "none", duration: 1, immediateRender: false },
                0
              );

            handoffST = ScrollTrigger.create({
              id: "syndicate-to-next-handoff",
              trigger: nextEl,
              start: "top bottom",
              end: "top top",
              scrub: true,
              invalidateOnRefresh: true,
              animation: handoffTl,
              onUpdate: syncStageVisibility,
              onRefresh: syncStageVisibility,
            });
          }

          syncStageVisibility();

          return () => {
            zoomST?.kill();
            handoffST?.kill();
          };
        }
      );

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef, dependencies: [nextSectionSelector] }
  );

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-[25] pointer-events-none select-none opacity-0 invisible overflow-hidden"
    >
      <div
        ref={frameRef}
        className="absolute top-0 left-0 overflow-hidden bg-[#07060f] will-change-[transform,width,height]"
      >
        <div ref={handoffParallaxRef} className="w-full h-full will-change-transform">
          <img
            ref={stageImgRef}
            src={imageSrc}
            alt={imageAlt}
            className="w-full h-full object-cover will-change-transform"
            style={{ objectPosition: "50% 50%" }}
          />
        </div>
        <div
          ref={vignetteRef}
          className="absolute inset-0 pointer-events-none opacity-0"
          style={{
            background:
              "radial-gradient(circle at 50% 42%, transparent 32%, rgba(7,6,15,0.58) 78%, rgba(7,6,15,0.92) 100%)",
          }}
        />
        <div
          ref={scrimRef}
          className="absolute inset-0 pointer-events-none opacity-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(7,6,15,0.22) 0%, rgba(7,6,15,0.58) 55%, rgba(7,6,15,0.96) 100%)",
          }}
        />
        <div
          ref={handoffScrimRef}
          className="absolute inset-0 pointer-events-none opacity-0 bg-[#07060f]"
        />
      </div>
    </div>
  );
};
