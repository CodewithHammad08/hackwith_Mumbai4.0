import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Rotate3D, Sparkles } from "lucide-react";
import type { DomainItem } from "./domain-3d-card";

export interface Domain3DOrbitController {
  setScrollProgress: (val: number | null) => void;
}

export interface Domain3DOrbitProps {
  domains: DomainItem[];
  activeIndex: number;
  /** Optional continuous progress (0 .. domains.length - 1) driven by GSAP ScrollTrigger */
  scrollOrbitProgress?: number | null;
  /** Zero-rerender imperative controller ref for scroll-driven orbit ticks */
  controllerRef?: React.MutableRefObject<Domain3DOrbitController | null>;
  onSelectIndex?: (index: number) => void;
  onInspectDomain?: (domain: DomainItem) => void;
}

/**
 * Recreates the reference 3D cylindrical card-flipper animation tailored to
 * Hack With Mumbai 4.0 domains: vertical depth arc, double-sided metallic
 * slab thickness layers, ±180deg X-axis rotation exposing mission dossier backs,
 * and cursor-tracked 3D tilt on the foreground card — synced smoothly with scroll
 * and interactive controls.
 */
export const Domain3DOrbit: React.FC<Domain3DOrbitProps> = ({
  domains,
  activeIndex,
  scrollOrbitProgress = null,
  controllerRef,
  onSelectIndex,
  onInspectDomain,
}) => {
  const cardCount = domains.length;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cardsRefs = useRef<(HTMLDivElement | null)[]>([]);
  const frameId = useRef<number>(0);
  const isVisibleRef = useRef<boolean>(true);
  const scheduleLoopRef = useRef<(() => void) | null>(null);
  const hasScrollControlRef = useRef<boolean>(false);

  const progress = useRef<number>(activeIndex);
  const targetProgress = useRef<number>(activeIndex);
  const mouse = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const touchStartY = useRef<number | null>(null);

  const [metrics, setMetrics] = useState({ cardW: 450, cardH: 282, isMobile: false });

  // Imperative zero-rerender controller for ScrollTrigger updates
  useEffect(() => {
    if (!controllerRef) return;
    controllerRef.current = {
      setScrollProgress: (val: number | null) => {
        if (val !== null && Number.isFinite(val)) {
          hasScrollControlRef.current = true;
          targetProgress.current = val;
          scheduleLoopRef.current?.();
        } else {
          hasScrollControlRef.current = false;
        }
      },
    };
    return () => {
      controllerRef.current = null;
    };
  }, [controllerRef]);

  // Sync continuous scroll-driven progress when active via prop
  useEffect(() => {
    if (scrollOrbitProgress !== null && Number.isFinite(scrollOrbitProgress)) {
      hasScrollControlRef.current = true;
      targetProgress.current = scrollOrbitProgress;
      scheduleLoopRef.current?.();
    } else {
      hasScrollControlRef.current = false;
    }
  }, [scrollOrbitProgress]);

  // Snap smoothly along shortest path when activeIndex is chosen via button/filter/pill
  useEffect(() => {
    if (cardCount === 0 || scrollOrbitProgress !== null || hasScrollControlRef.current) return;
    const currentWrapped =
      ((targetProgress.current % cardCount) + cardCount) % cardCount;
    let delta = activeIndex - currentWrapped;
    if (delta > cardCount / 2) delta -= cardCount;
    if (delta < -cardCount / 2) delta += cardCount;
    targetProgress.current += delta;
    scheduleLoopRef.current?.();
  }, [activeIndex, cardCount, scrollOrbitProgress]);

  useEffect(() => {
    const handleResize = () => {
      const w = containerRef.current?.clientWidth || window.innerWidth;
      const h = containerRef.current?.clientHeight || window.innerHeight * 0.7;
      const isMobile = window.innerWidth < 768;
      const isNarrow = w < 640;
      const byWidth = Math.round(w * (isNarrow ? 0.88 : isMobile ? 0.8 : 0.52));
      const byHeight = Math.round(h * 0.72);
      const cardW = isNarrow
        ? Math.min(390, Math.max(274, byWidth))
        : Math.min(540, Math.max(280, Math.min(byWidth, byHeight)));
      const cardH = Math.round(cardW / (isNarrow ? 1.38 : 1.62));
      setMetrics({ cardW, cardH, isMobile });
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = el.getBoundingClientRect();
      const rx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ry = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      mouse.current.targetX = Math.max(-1, Math.min(1, rx));
      mouse.current.targetY = Math.max(-1, Math.min(1, ry));
      scheduleLoopRef.current?.();
    };

    const onPointerLeave = () => {
      mouse.current.targetX = 0;
      mouse.current.targetY = 0;
      scheduleLoopRef.current?.();
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) touchStartY.current = e.touches[0].clientY;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (touchStartY.current === null || e.changedTouches.length === 0) return;
      const dy = e.changedTouches[0].clientY - touchStartY.current;
      touchStartY.current = null;
      if (Math.abs(dy) > 28 && onSelectIndex && cardCount > 0) {
        hasScrollControlRef.current = false;
        const dir = dy < 0 ? 1 : -1;
        onSelectIndex((activeIndex + dir + cardCount) % cardCount);
      }
    };

    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerleave", onPointerLeave);
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerleave", onPointerLeave);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchend", onTouchEnd);
    };
  }, [activeIndex, cardCount, onSelectIndex]);

  useEffect(() => {
    const el = containerRef.current;
    let isCancelled = false;

    const renderFrame = () => {
      const diffP = targetProgress.current - progress.current;
      const diffMX = mouse.current.targetX - mouse.current.x;
      const diffMY = mouse.current.targetY - mouse.current.y;

      progress.current += Math.abs(diffP) < 0.0004 ? diffP : diffP * (metrics.isMobile ? 0.18 : 0.12);
      mouse.current.x += Math.abs(diffMX) < 0.0004 ? diffMX : diffMX * 0.08;
      mouse.current.y += Math.abs(diffMY) < 0.0004 ? diffMY : diffMY * 0.08;

      const cardEls = cardsRefs.current;
      const h = containerRef.current?.clientHeight || 580;
      const { cardH, isMobile } = metrics;
      const virtualActiveIndex = progress.current;

      for (let i = 0; i < cardCount; i++) {
        const card = cardEls[i];
        if (!card) continue;

        let offset = i - virtualActiveIndex;
        const halfCount = cardCount / 2;
        while (offset > halfCount) offset -= cardCount;
        while (offset < -halfCount) offset += cardCount;

        const absOffset = Math.abs(offset);
        const sign = Math.sign(offset);

        if (absOffset > 2.7) {
          card.style.visibility = "hidden";
          continue;
        }
        card.style.visibility = "visible";

        const gap = 42;
        const peekAmount = -38;
        const D = 1350;

        let y = 0;
        let z = 0;
        let rot = 0;

        if (absOffset <= 1) {
          const t = absOffset;
          const easedT = t * t * (3 - 2 * t);
          const targetY = cardH + gap;
          y = -sign * (easedT * targetY);
          z = 260 + easedT * (90 - 260);
          rot = easedT * 132;
        } else if (absOffset <= 2) {
          const t = absOffset - 1;
          const easedT = t * t * (3 - 2 * t);
          const yStart = cardH + gap;
          const zStart = 90;
          const rotStart = 132;
          const zEnd = -95;
          const rotEnd = 175;
          const sEnd = D / (D - zEnd);
          const yEnd = (h / 2 - peekAmount) / sEnd - cardH / 2;
          const currentY = yStart + easedT * (yEnd - yStart);
          y = -sign * currentY;
          z = zStart + easedT * (zEnd - zStart);
          rot = rotStart + easedT * (rotEnd - rotStart);
        } else {
          const t = Math.min(absOffset - 2, 1);
          const easedT = t * t * (3 - 2 * t);
          const zStart = -95;
          const rotStart = 175;
          const zEnd3 = -280;
          const rotEnd3 = 195;
          const sEnd2 = D / (D - zStart);
          const yEnd2 = (h / 2 - peekAmount) / sEnd2 - cardH / 2;
          const sEnd3 = D / (D - zEnd3);
          const yEnd3 = (h / 2 + 80) / sEnd3 + cardH / 2;
          const currentY = yEnd2 + easedT * (yEnd3 - yEnd2);
          y = -sign * currentY;
          z = zStart + easedT * (zEnd3 - zStart);
          rot = rotStart + easedT * (rotEnd3 - rotStart);
        }

        // Smooth organic atmospheric fade as cards orbit into distance (no hard box clip)
        const fade =
          absOffset <= 1.65
            ? 1
            : Math.max(0, 1 - (absOffset - 1.65) / 1.05);

        const localCardRotation = -sign * rot;
        const centerFactor = isMobile ? 0 : Math.max(0, 1 - absOffset);
        const activeTiltX = -mouse.current.y * 12 * centerFactor;
        const activeTiltY = mouse.current.x * 15 * centerFactor;

        const totalRotX = localCardRotation + activeTiltX;
        const totalRotY = activeTiltY;

        card.style.opacity = fade.toFixed(3);
        card.style.zIndex = Math.round(z + 400).toString();
        card.style.transform = `translate3d(0, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${totalRotX.toFixed(2)}deg) rotateY(${totalRotY.toFixed(2)}deg) rotateZ(-2.5deg)`;
      }

      const settled =
        Math.abs(targetProgress.current - progress.current) < 0.0005 &&
        Math.abs(mouse.current.targetX - mouse.current.x) < 0.0005 &&
        Math.abs(mouse.current.targetY - mouse.current.y) < 0.0005;

      if (!settled && isVisibleRef.current && !isCancelled) {
        frameId.current = requestAnimationFrame(renderFrame);
      } else {
        frameId.current = 0;
      }
    };

    const scheduleLoop = () => {
      if (isCancelled || !isVisibleRef.current || frameId.current !== 0) return;
      frameId.current = requestAnimationFrame(renderFrame);
    };
    scheduleLoopRef.current = scheduleLoop;

    let io: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        ([entry]) => {
          isVisibleRef.current = entry.isIntersecting;
          if (entry.isIntersecting) {
            scheduleLoop();
          } else if (frameId.current) {
            cancelAnimationFrame(frameId.current);
            frameId.current = 0;
          }
        },
        { rootMargin: "200px 0px" }
      );
      io.observe(el);
    }

    // Paint initial frame synchronously, then sleep until interaction/scroll
    renderFrame();

    return () => {
      isCancelled = true;
      scheduleLoopRef.current = null;
      io?.disconnect();
      if (frameId.current) {
        cancelAnimationFrame(frameId.current);
        frameId.current = 0;
      }
    };
  }, [metrics, cardCount]);

  // On mobile, skip intermediate 3D thickness layers so GPU handles 2 planes per card instead of 5
  const thicknessLayers = metrics.isMobile
    ? [-1.6, 1.6]
    : [-1.6, -0.8, 0, 0.8, 1.6];

  const handleStep = (dir: number) => {
    if (!onSelectIndex || cardCount === 0) return;
    hasScrollControlRef.current = false;
    onSelectIndex((activeIndex + dir + cardCount) % cardCount);
  };

  return (
    <div className="relative w-full overflow-visible">
      {/* Floating Top HUD Controls (no outer box container) */}
      <div className="relative z-30 max-w-5xl mx-auto flex items-center justify-between px-3 sm:px-6 mb-2 gap-2">
        <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-black/75 md:bg-black/45 border border-white/15 md:backdrop-blur-md font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#ffd23f] shadow-lg min-w-0">
          <Rotate3D className="w-4 h-4 text-[#ff3d8b] shrink-0" />
          <span className="truncate">3D MISSION ORBIT // {domains[activeIndex]?.number}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="Previous Domain"
            className="min-w-[40px] min-h-[40px] px-3 sm:px-3.5 py-2 rounded-full bg-black/75 md:bg-black/45 hover:bg-[#e63946] border border-white/15 md:backdrop-blur-md text-white font-mono text-[10px] font-bold uppercase inline-flex items-center justify-center gap-1 cursor-pointer transition-colors shadow-lg touch-manipulation"
          >
            <ChevronUp className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            <span className="hidden sm:inline">PREV</span>
          </button>
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="Next Domain"
            className="min-w-[40px] min-h-[40px] px-3 sm:px-3.5 py-2 rounded-full bg-black/75 md:bg-black/45 hover:bg-[#e63946] border border-white/15 md:backdrop-blur-md text-white font-mono text-[10px] font-bold uppercase inline-flex items-center justify-center gap-1 cursor-pointer transition-colors shadow-lg touch-manipulation"
          >
            <ChevronDown className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            <span className="hidden sm:inline">NEXT</span>
          </button>
        </div>
      </div>

      {/* Full-Screen Transparent 3D Stage blended directly over GTA Sunset Backdrop */}
      <div
        ref={containerRef}
        className="relative w-full h-[56vh] min-h-[470px] sm:h-[74vh] sm:min-h-[650px] max-h-[820px] flex items-center justify-center overflow-visible select-none touch-pan-y"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 58% 48% at 50% 50%, rgba(255,61,139,0.12) 0%, rgba(106,61,240,0.06) 42%, transparent 72%)",
          }}
        />

        <div
          className="relative w-full h-full flex items-center justify-center pointer-events-none"
          style={{ perspective: "1350px" }}
        >
          <div
            className="relative"
            style={{
              width: `${metrics.cardW}px`,
              height: `${metrics.cardH}px`,
              transformStyle: "preserve-3d",
            }}
          >
            {domains.map((domain, i) => (
              <div
                key={domain.id}
                ref={(el) => {
                  cardsRefs.current[i] = el;
                }}
                onClick={() => {
                  if (i === activeIndex && onInspectDomain) {
                    onInspectDomain(domain);
                  } else {
                    onSelectIndex?.(i);
                  }
                }}
                className="absolute inset-0 pointer-events-auto cursor-pointer"
                style={{
                  width: `${metrics.cardW}px`,
                  height: `${metrics.cardH}px`,
                  transformStyle: "preserve-3d",
                  backfaceVisibility: "visible",
                }}
              >
                {thicknessLayers.map((zOffset, layerIdx) => {
                  const isFrontFace = layerIdx === thicknessLayers.length - 1;
                  const isBackFace = layerIdx === 0;

                  if (!isFrontFace && !isBackFace) {
                    return (
                      <div
                        key={layerIdx}
                        className="absolute inset-0 rounded-[18px] border border-[#736b8e] pointer-events-none"
                        style={{
                          backgroundColor: "#4b455f",
                          transform: `translateZ(${zOffset}px)`,
                        }}
                      />
                    );
                  }

                  if (isFrontFace) {
                    return (
                      <div
                        key={layerIdx}
                        className="absolute inset-0 rounded-[20px] border-2 p-4 sm:p-6 md:p-8 flex flex-col justify-between overflow-hidden"
                        style={{
                          background:
                            "linear-gradient(145deg, rgba(20,15,38,0.95) 0%, rgba(10,8,20,0.97) 100%)",
                          borderColor: domain.color || "#ffd23f",
                          transform: `translateZ(${zOffset}px)`,
                          backfaceVisibility: "hidden",
                          WebkitBackfaceVisibility: "hidden",
                          boxShadow: `0 24px 60px rgba(0,0,0,0.75), inset 0 1px 1px rgba(255,255,255,0.22), 0 0 42px ${domain.color}38`,
                        }}
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-12 -top-12 w-44 h-44 rounded-full opacity-30"
                          style={{
                            background: `radial-gradient(circle, ${domain.color}, transparent 70%)`,
                          }}
                        />

                        <div>
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span className="text-[10px] sm:text-[11px] px-2.5 py-0.5 font-black uppercase tracking-wider rounded bg-[#e63946] text-white border border-black">
                              {domain.number}
                            </span>
                            <span className="text-[10px] font-mono font-black bg-[#ffd23f] text-black px-2.5 py-0.5 rounded border border-black">
                              ★ {domain.prize}
                            </span>
                          </div>

                          <span
                            className="text-[11px] font-black uppercase tracking-widest flex items-center gap-1.5"
                            style={{ color: domain.color }}
                          >
                            <span>{domain.icon}</span>
                            <span>{domain.badge}</span>
                          </span>
                          <h3 className="font-round-bold text-lg sm:text-2xl font-black uppercase text-white leading-tight mt-0.5 sm:mt-1">
                            {domain.title}
                          </h3>
                          <p className="text-[11px] sm:text-xs text-zinc-300 mt-1.5 sm:mt-2 leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-3">
                            {domain.description}
                          </p>
                        </div>

                        <div className="bg-black/65 p-2 sm:p-3 rounded-xl border border-white/15">
                          <span className="text-[9px] font-black uppercase text-[#ff8c38] tracking-wider flex items-center justify-between gap-1 mb-0.5">
                            <span className="flex items-center gap-1">
                              <Sparkles className="w-3 h-3" />
                              <span>SCOPE &amp; TECH STACK</span>
                            </span>
                            {onInspectDomain && (
                              <span className="text-[#ffd23f] text-[8px] sm:text-[9px]">
                                TAP TO EXPAND ↗
                              </span>
                            )}
                          </span>
                          <p className="text-[10px] sm:text-[11px] text-zinc-200 italic line-clamp-2">
                            &ldquo;{domain.challenge}&rdquo;
                          </p>
                          {domain.tags && domain.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {domain.tags.slice(0, 5).map((tag) => (
                                <span
                                  key={tag}
                                  className="text-[8px] sm:text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-zinc-200"
                                >
                                  {tag}
                                </span>
                              ))}
                              {domain.tags.length > 5 && (
                                <span className="text-[8px] sm:text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-[#ffd23f]">
                                  +{domain.tags.length - 5}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }

                  // Back Face exposed smoothly as cards flip over the top/bottom of the orbit
                  return (
                    <div
                      key={layerIdx}
                      className="absolute inset-0 rounded-[18px] border border-white/20 overflow-hidden p-5 flex flex-col justify-between"
                      style={{
                        background:
                          "linear-gradient(155deg, #110d1e 0%, #1c1530 100%)",
                        transform: `translateZ(${zOffset}px) rotateX(180deg)`,
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        boxShadow: "inset 0 1px 1px rgba(255,255,255,0.16)",
                      }}
                    >
                      <div className="h-8 -mx-5 -mt-1 bg-black/90 border-y border-white/15 flex items-center justify-between px-5">
                        <span className="font-mono text-[9px] uppercase tracking-[0.26em] text-zinc-300">
                          HACK WITH MUMBAI 4.0
                        </span>
                        <span
                          className="font-mono text-[9px] font-bold uppercase tracking-widest"
                          style={{ color: domain.color }}
                        >
                          {domain.category}
                        </span>
                      </div>

                      <div className="text-left font-mono">
                        <div className="text-xs font-bold tracking-[0.16em] text-[#fff9cb] uppercase">
                          {domain.number} // {domain.title}
                        </div>
                        <div className="text-[10px] text-zinc-300 mt-1 line-clamp-2">
                          {domain.challenge}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Floating Quick Orbit Selector Pills (blended over backdrop) */}
      <div className="relative z-30 flex items-center justify-center gap-2 pt-3 px-4 flex-wrap max-w-5xl mx-auto">
        {domains.map((d, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => onSelectIndex?.(idx)}
              className={`min-h-[36px] sm:min-h-0 px-3 py-1.5 sm:py-1 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer border md:backdrop-blur-md touch-manipulation ${
                isCurrent
                  ? "bg-[#ffd23f] text-black border-black shadow-[3px_3px_0px_#e63946] scale-105"
                  : "bg-black/75 md:bg-black/45 text-zinc-300 border-white/15 hover:text-white hover:border-white/40"
              }`}
            >
              {d.number.replace("TRACK ", "T").replace("DOMAIN ", "D")} • {d.shortLabel || d.category}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Domain3DOrbit;
