import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/all";
import { Volume2, VolumeX, ChevronDown } from "lucide-react";
import { HACKATHON_DETAILS } from "../constants/hackathonData";
import ConcreteWallBackdrop from "../components/ConcreteWallBackdrop";
import TimelinePoster from "../components/TimelinePoster";
import { getPosterAccent } from "../constants/timelineThemes";
import { TimelineVfxEngine } from "../utils/timelineVfx";
import { timelineAudio } from "../utils/timelineAudio";

/**
 * Scroll schedule for the coordinated master sequence (progress 0 -> 1):
 * - 0.000 -> 0.145 : Scene 01 (Character intro video, guns aimed -> firing climax)
 * - 0.145 -> 0.215 : Scene 02 (Muzzle flash, lens break, push-in match-cut, Bullet 01 flight)
 * - 0.215 -> 0.890 : Scene 03-04 (6 bullet impacts & vintage poster reveals across the wall)
 * - 0.890 -> 1.000 : Scene 05 (Grand Finale completed wall hold)
 */
const VIDEO_CLIMAX_END = 3.55; // Right after dual muzzle burst & lens shatter (~3.0-3.45s)

const SHOT_WINDOWS = [
  // Phase 01 — 09:30 (Right side): linked directly to the intro shot transition
  {
    travelStart: 0.155,
    impact: 0.215,
    settleEnd: 0.255,
    intensity: 1.2,
    shake: 10,
    panX: -14,
    panY: 12,
  },
  // Phase 02 — 10:00 (Opposite / Left side)
  {
    travelStart: 0.27,
    impact: 0.335,
    settleEnd: 0.375,
    intensity: 1.0,
    shake: 7,
    panX: 16,
    panY: 12,
  },
  // Phase 03 — 10:30 (Top center)
  {
    travelStart: 0.4,
    impact: 0.465,
    settleEnd: 0.505,
    intensity: 1.05,
    shake: 7,
    panX: 0,
    panY: 14,
  },
  // Phase 04 — 13:00 (Bottom left — heavily distressed)
  {
    travelStart: 0.53,
    impact: 0.595,
    settleEnd: 0.635,
    intensity: 1.1,
    shake: 8,
    panX: 16,
    panY: -12,
  },
  // Phase 05 — 15:00 (Bottom right — stronger burst & shake)
  {
    travelStart: 0.66,
    impact: 0.725,
    settleEnd: 0.765,
    intensity: 1.45,
    shake: 13,
    panX: -15,
    panY: -12,
  },
  // Phase 06 — 16:00 (Bottom center — Grand Finale)
  {
    travelStart: 0.79,
    impact: 0.855,
    settleEnd: 0.905,
    intensity: 1.75,
    shake: 15,
    panX: 0,
    panY: -10,
  },
];

// Desktop 3x2 staggered grid placements matching Part 5 left/right choreography
const DESKTOP_GRID_SLOTS = [
  "lg:col-start-3 lg:row-start-1 lg:translate-y-2", // Phase 01: Right side
  "lg:col-start-1 lg:row-start-1 lg:translate-y-1", // Phase 02: Opposite (left) side
  "lg:col-start-2 lg:row-start-1 lg:-translate-y-3", // Phase 03: Top center
  "lg:col-start-1 lg:row-start-2 lg:translate-y-2", // Phase 04: Bottom left
  "lg:col-start-3 lg:row-start-2 lg:translate-y-1", // Phase 05: Bottom right
  "lg:col-start-2 lg:row-start-2 lg:-translate-y-1 lg:scale-[1.03]", // Phase 06: Grand Finale center
];

const POSTER_BASE_ROTATIONS = [1.6, -1.9, 0.9, -2.1, 1.8, -0.6];

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smoothstep = (edge0, edge1, x) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

const Timeline = () => {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const videoLayerRef = useRef(null);
  const videoRef = useRef(null);
  const muzzleFlashRef = useRef(null);
  const wallLayerRef = useRef(null);
  const wallCameraRef = useRef(null);
  const wallShakeRef = useRef(null);
  const wallHeaderRef = useRef(null);
  const mobileViewportRef = useRef(null);
  const mobileTrackRef = useRef(null);
  const scrollHintRef = useRef(null);
  const progressBarRef = useRef(null);
  const vfxCanvasRef = useRef(null);

  const desktopPosterRefs = useRef([]);
  const desktopCrackRefs = useRef([]);
  const desktopImpactRefs = useRef([]);

  const mobilePosterRefs = useRef([]);
  const mobileCrackRefs = useRef([]);
  const mobileImpactRefs = useRef([]);
  const mobileSlotRefs = useRef([]);

  const [activePhase, setActivePhase] = useState(-1);
  const [finaleGlow, setFinaleGlow] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Detect prefers-reduced-motion cleanly
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const handleToggleSound = () => {
    const next = timelineAudio.setEnabled(!soundEnabled);
    setSoundEnabled(next);
  };

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const video = videoRef.current;
    const canvas = vfxCanvasRef.current;
    if (!section || !stage) return;

    // Reduced-motion fallback: reveal wall and all 6 posters cleanly without pin/shake
    if (reducedMotion) {
      desktopPosterRefs.current.forEach((el) => {
        if (el) gsap.set(el, { opacity: 1, scale: 1 });
      });
      desktopCrackRefs.current.forEach((el) => {
        if (el) gsap.set(el, { opacity: 1, scale: 1 });
      });
      if (wallLayerRef.current) gsap.set(wallLayerRef.current, { opacity: 1 });
      if (wallHeaderRef.current) gsap.set(wallHeaderRef.current, { opacity: 1, y: 0 });
      setActivePhase(5);
      setFinaleGlow(1);
      return;
    }

    let isDestroyed = false;
    let isVisible = false;
    let isSeeking = false;
    let pendingSeekTime = null;
    let targetVideoTime = 0.04;
    let currentVideoTime = 0.04;
    let watchdogTimer = null;
    let rafId = null;
    let lastProgress = 0;
    let lastTriggeredPhase = -1;
    let shakeAmp = 0;
    let shakeTime = 0;

    // Initialize Canvas VFX Engine
    let vfx = null;
    if (canvas) {
      vfx = new TimelineVfxEngine(canvas);
      vfx.resize();
      vfx.start();
    }

    const handleResize = () => {
      if (vfx) vfx.resize();
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", handleResize);

    // Non-blocking video seek controller (eliminates browser decoder stalls)
    const isLowEnd =
      typeof navigator !== "undefined" &&
      ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
        "ontouchstart" in window ||
        window.innerWidth < 768);
    const lerpFactor = isLowEnd ? 0.34 : 0.24;
    const minSeekDelta = isLowEnd ? 0.025 : 0.014;

    if (video) {
      video.pause();
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.preload = "auto";
    }

    const unlockDecoder = () => {
      if (isDestroyed) return;
      isSeeking = false;
      if (watchdogTimer) {
        clearTimeout(watchdogTimer);
        watchdogTimer = null;
      }
      if (pendingSeekTime !== null) {
        const next = pendingSeekTime;
        pendingSeekTime = null;
        dispatchSeek(next);
      }
    };

    const dispatchSeek = (time) => {
      if (isDestroyed || !video || videoError || !video.duration || isNaN(video.duration)) {
        return;
      }
      const safeMax = Math.min(video.duration - 0.04, VIDEO_CLIMAX_END);
      const safeTime = Math.max(0.02, Math.min(safeMax, time));
      if (Math.abs(video.currentTime - safeTime) < minSeekDelta) return;

      if (isSeeking || video.seeking) {
        pendingSeekTime = safeTime;
        return;
      }

      isSeeking = true;
      if (watchdogTimer) clearTimeout(watchdogTimer);
      watchdogTimer = setTimeout(() => {
        if (!isDestroyed && isSeeking) unlockDecoder();
      }, 320);

      try {
        video.currentTime = safeTime;
      } catch {
        unlockDecoder();
      }

      if ("requestVideoFrameCallback" in video) {
        try {
          video.requestVideoFrameCallback(() => unlockDecoder());
        } catch {
          // Handled by 'seeked'
        }
      }
    };

    const handleSeeked = () => unlockDecoder();
    if (video) {
      video.addEventListener("seeked", handleSeeked);
    }

    const paintInitialFrame = () => {
      if (isDestroyed || !video || !video.duration) return;
      dispatchSeek(0.04);
    };

    if (video) {
      if (video.readyState >= 1 && video.duration) {
        paintInitialFrame();
      } else {
        video.addEventListener("loadedmetadata", paintInitialFrame, { once: true });
        video.addEventListener("canplay", paintInitialFrame, { once: true });
      }
    }

    // Measure live canvas-relative target coordinates for the active layout
    const getImpactPoint = (phaseIdx) => {
      const isDesktop = window.innerWidth >= 1024;
      const targetEl = isDesktop
        ? desktopImpactRefs.current[phaseIdx]
        : mobileImpactRefs.current[phaseIdx];
      if (!canvas || !targetEl) {
        return {
          x: (canvas?.clientWidth || 1000) * 0.5,
          y: (canvas?.clientHeight || 700) * 0.5,
        };
      }
      const cRect = canvas.getBoundingClientRect();
      const tRect = targetEl.getBoundingClientRect();
      return {
        x: tRect.left - cRect.left + tRect.width * 0.5,
        y: tRect.top - cRect.top + tRect.height * 0.5,
      };
    };

    const triggerImpact = (phaseIdx) => {
      const win = SHOT_WINDOWS[phaseIdx];
      if (!win || !vfx) return;
      const pt = getImpactPoint(phaseIdx);
      vfx.spawnImpact(pt.x, pt.y, {
        intensity: win.intensity,
        accent: getPosterAccent(phaseIdx),
        isFinale: phaseIdx === 5,
        isTransition: phaseIdx === 0,
      });
      shakeAmp = Math.max(shakeAmp, win.shake);
      shakeTime = 0;
      timelineAudio.playShotAndImpact(win.intensity);
    };

    // Smooth video scrubbing & damped camera shake loop
    let prevTick = performance.now();
    const tick = (now) => {
      if (isDestroyed) return;
      const dt = Math.min(0.05, Math.max(0.004, (now - prevTick) / 1000));
      prevTick = now;

      if (isVisible && video && !videoError && video.duration && !isNaN(video.duration)) {
        const diff = targetVideoTime - currentVideoTime;
        if (Math.abs(diff) > 0.002) {
          currentVideoTime += diff * lerpFactor;
        } else {
          currentVideoTime = targetVideoTime;
        }
        if (lastProgress < 0.23) {
          dispatchSeek(currentVideoTime);
        }
      }

      if (wallShakeRef.current) {
        if (shakeAmp > 0.15) {
          shakeTime += dt * 42;
          const sx = Math.sin(shakeTime * 1.9) * shakeAmp;
          const sy = Math.cos(shakeTime * 2.3) * shakeAmp * 0.72;
          const sr = Math.sin(shakeTime * 1.4) * (shakeAmp * 0.045);
          wallShakeRef.current.style.transform = `translate3d(${sx.toFixed(2)}px, ${sy.toFixed(2)}px, 0) rotate(${sr.toFixed(2)}deg)`;
          shakeAmp *= Math.pow(0.025, dt);
        } else if (shakeAmp !== 0) {
          shakeAmp = 0;
          wallShakeRef.current.style.transform = "translate3d(0, 0, 0) rotate(0deg)";
        }
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    // Master update driven deterministically by ScrollTrigger progress (0..1)
    const applyMasterState = (p) => {
      const goingForward = p >= lastProgress;
      lastProgress = p;

      const isDesktop = window.innerWidth >= 1024;
      const cW = canvas ? canvas.clientWidth : window.innerWidth;
      const cH = canvas ? canvas.clientHeight : window.innerHeight;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      if (scrollHintRef.current) {
        const hintAlpha = videoError ? 0 : 1 - smoothstep(0.015, 0.06, p);
        scrollHintRef.current.style.opacity = hintAlpha.toFixed(3);
      }

      // Map 0.00 -> 0.195 to video 0.04s -> 3.55s
      const videoNorm = smoothstep(0.0, 0.195, p);
      targetVideoTime = 0.04 + videoNorm * (VIDEO_CLIMAX_END - 0.04);

      const transitionOut = smoothstep(0.145, 0.21, p);
      if (videoLayerRef.current) {
        if (videoError) {
          videoLayerRef.current.style.opacity = "0";
          videoLayerRef.current.style.pointerEvents = "none";
        } else {
          const introScale = 1.14 + smoothstep(0.0, 0.145, p) * 0.06 + transitionOut * 0.36;
          const blurPx = transitionOut * 7.5;
          const vidOpacity = 1 - transitionOut;
          videoLayerRef.current.style.opacity = vidOpacity.toFixed(3);
          videoLayerRef.current.style.transform = `scale(${introScale.toFixed(3)})`;
          videoLayerRef.current.style.filter =
            blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : "none";
          videoLayerRef.current.style.pointerEvents = vidOpacity > 0.05 ? "auto" : "none";
        }
      }

      if (muzzleFlashRef.current) {
        const flashIn = smoothstep(0.125, 0.155, p);
        const flashOut = 1 - smoothstep(0.155, 0.205, p);
        const flashOpacity = videoError ? 0 : Math.min(flashIn, flashOut) * 0.92;
        muzzleFlashRef.current.style.opacity = flashOpacity.toFixed(3);
      }

      const wallIn = videoError ? 1 : smoothstep(0.14, 0.205, p);
      if (wallLayerRef.current) {
        wallLayerRef.current.style.opacity = wallIn.toFixed(3);
      }
      if (wallHeaderRef.current) {
        const headerIn = smoothstep(0.18, 0.235, p);
        wallHeaderRef.current.style.opacity = headerIn.toFixed(3);
        wallHeaderRef.current.style.transform = `translate3d(0, ${((1 - headerIn) * 14).toFixed(1)}px, 0)`;
      }

      let currentPhase = -1;
      const projectiles = [];

      // Mobile track centering MUST run before getImpactPoint so bullet lands on shifted poster
      for (let i = 0; i < SHOT_WINDOWS.length; i++) {
        if (p >= SHOT_WINDOWS[i].impact) {
          currentPhase = i;
        }
      }

      if (isDesktop) {
        let camX = 0;
        let camY = 0;
        let camScale = 1;
        if (currentPhase >= 0) {
          const activeWin = SHOT_WINDOWS[currentPhase];
          const pullBack = smoothstep(0.89, 0.96, p);
          camX = activeWin.panX * (1 - pullBack);
          camY = activeWin.panY * (1 - pullBack);
          camScale = 1 + 0.022 * (1 - pullBack);
        }
        if (wallCameraRef.current) {
          wallCameraRef.current.style.transform = `translate3d(${camX.toFixed(2)}px, ${camY.toFixed(2)}px, 0) scale(${camScale.toFixed(4)})`;
        }
      } else if (mobileTrackRef.current && mobileViewportRef.current) {
        if (wallCameraRef.current) {
          wallCameraRef.current.style.transform = "translate3d(0, 0, 0) scale(1)";
        }
        // Center whichever poster is approaching impact or currently active
        let focusIdx = Math.max(0, currentPhase);
        for (let i = 0; i < SHOT_WINDOWS.length; i++) {
          if (p >= SHOT_WINDOWS[i].travelStart && p < SHOT_WINDOWS[i].impact) {
            focusIdx = i;
            break;
          }
        }
        const slotEl = mobileSlotRefs.current[focusIdx];
        if (slotEl) {
          const vpH = mobileViewportRef.current.clientHeight;
          const slotCenter = slotEl.offsetTop + slotEl.offsetHeight * 0.5;
          const targetY = vpH * 0.5 - slotCenter;
          mobileTrackRef.current.style.transform = `translate3d(0, ${targetY.toFixed(1)}px, 0)`;
        }
      }

      for (let i = 0; i < SHOT_WINDOWS.length; i++) {
        const win = SHOT_WINDOWS[i];

        if (p >= win.travelStart && p < win.impact) {
          const flightP = clamp01((p - win.travelStart) / (win.impact - win.travelStart));
          const targetPt = getImpactPoint(i);
          const originPt =
            i === 0
              ? { x: cW * 0.52, y: cH * 0.52 }
              : i % 2 === 1
              ? { x: cW * 0.86, y: cH * 0.84 }
              : { x: cW * 0.14, y: cH * 0.84 };

          projectiles.push({
            startX: originPt.x,
            startY: originPt.y,
            endX: targetPt.x,
            endY: targetPt.y,
            progress: flightP,
            accent: getPosterAccent(i),
            depthBoost: i === 0 ? 2.3 : 1.55,
          });
        }

        const posterEl = isDesktop
          ? desktopPosterRefs.current[i]
          : mobilePosterRefs.current[i];
        const crackEl = isDesktop
          ? desktopCrackRefs.current[i]
          : mobileCrackRefs.current[i];

        if (crackEl) {
          const crackAlpha = smoothstep(win.impact - 0.008, win.impact + 0.012, p);
          crackEl.style.opacity = crackAlpha.toFixed(3);
          const crackScale = 0.65 + crackAlpha * 0.35;
          crackEl.style.transform = `scale(${crackScale.toFixed(3)})`;
        }

        if (posterEl) {
          const reveal = smoothstep(win.impact - 0.004, win.settleEnd, p);
          if (reveal <= 0.002) {
            posterEl.style.opacity = "0";
            posterEl.style.pointerEvents = "none";
          } else {
            const snapScale =
              reveal < 0.65
                ? 0.72 + (reveal / 0.65) * 0.31
                : 1.03 - ((reveal - 0.65) / 0.35) * 0.03;
            const tiltX = (1 - reveal) * 18;
            const dropY = (1 - reveal) * -14;
            const baseRot = POSTER_BASE_ROTATIONS[i] || 0;

            posterEl.style.opacity = Math.min(1, reveal * 1.35).toFixed(3);
            posterEl.style.pointerEvents = reveal > 0.4 ? "auto" : "none";
            posterEl.style.transform = `perspective(900px) translate3d(0, ${dropY.toFixed(1)}px, 0) rotateX(${tiltX.toFixed(1)}deg) rotate(${baseRot}deg) scale(${snapScale.toFixed(3)})`;
          }
        }
      }

      if (goingForward && currentPhase > lastTriggeredPhase) {
        for (let idx = lastTriggeredPhase + 1; idx <= currentPhase; idx++) {
          triggerImpact(idx);
        }
      }
      lastTriggeredPhase = currentPhase;

      setActivePhase((prev) => (prev === currentPhase ? prev : currentPhase));
      const nextFinaleGlow = p >= 0.855 ? smoothstep(0.855, 0.91, p) : 0;
      setFinaleGlow((prev) => (Math.abs(prev - nextFinaleGlow) < 0.05 ? prev : nextFinaleGlow));

      if (vfx) {
        vfx.setScrollProjectiles(projectiles);
      }
    };

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: () => (window.innerWidth >= 1024 ? "+=680%" : "+=540%"),
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onToggle: (self) => {
        isVisible = self.isActive;
      },
      onUpdate: (self) => {
        if (isDestroyed) return;
        isVisible = true;
        applyMasterState(self.progress);
      },
    });

    applyMasterState(st.progress || 0);

    const refreshTimer = setTimeout(() => {
      if (!isDestroyed) {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      }
    }, 90);

    return () => {
      isDestroyed = true;
      clearTimeout(refreshTimer);
      if (rafId) cancelAnimationFrame(rafId);
      if (watchdogTimer) clearTimeout(watchdogTimer);
      window.removeEventListener("resize", handleResize);
      if (video) {
        video.removeEventListener("seeked", handleSeeked);
        video.removeEventListener("loadedmetadata", paintInitialFrame);
        video.removeEventListener("canplay", paintInitialFrame);
      }
      if (vfx) {
        vfx.stop();
        vfx.clear();
      }
      st.kill();
    };
  }, [reducedMotion, videoError]);

  const schedule = HACKATHON_DETAILS.schedule;

  return (
    <section
      id="timeline"
      ref={sectionRef}
      aria-label="The Clock Bends — Hack With Mumbai 4.0 Timeline"
      className={`relative w-full z-30 overflow-hidden bg-[#08070b] ${
        reducedMotion ? "py-20 min-h-screen" : "h-dvh"
      }`}
    >
      <div
        ref={stageRef}
        className={`relative w-full ${reducedMotion ? "min-h-screen" : "h-full"} overflow-hidden`}
      >
        {/* ═══════════════════════════════════════════════════════════════
            LAYER 1: CONTINUOUS DARK WEATHERED CONCRETE WALL & POSTERS
           ═══════════════════════════════════════════════════════════════ */}
        <div
          ref={wallLayerRef}
          className={`relative w-full ${reducedMotion ? "min-h-screen py-16" : "h-full"} opacity-0`}
          style={{ willChange: "opacity" }}
        >
          <ConcreteWallBackdrop finaleGlow={finaleGlow} />

          {/* Wall Shake & Camera Pan Wrapper */}
          <div
            ref={wallShakeRef}
            className="relative z-10 w-full h-full flex flex-col justify-between"
            style={{ willChange: "transform" }}
          >
            {/* Compact Stenciled Wall Header — clears top floating NavBar */}
            <header
              ref={wallHeaderRef}
              className="relative z-20 pt-16 sm:pt-18 md:pt-20 pb-2 px-4 text-center opacity-0 shrink-0"
            >
              <div className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.28em] text-[#ffb0c4]/85 mb-1">
                <span className="inline-block w-2 h-2 bg-[#e63946] shadow-[0_0_8px_#e63946]" />
                <span>36-HOUR MISSION LOG • HACK WITH INDIA</span>
              </div>
              <h2 className="font-anton text-3xl sm:text-4xl md:text-5xl lg:text-[3.4rem] leading-[0.92] tracking-tight text-[#fff6df] uppercase drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)]">
                THE CLOCK <span className="g">BENDS</span>
                <span className="hidden sm:inline text-white/35 mx-3 font-mono text-lg align-middle">
                  //
                </span>
                <span className="block sm:inline text-sm sm:text-base md:text-lg font-mono tracking-[0.22em] text-[#ff2e88] align-middle mt-0.5 sm:mt-0">
                  HACK WITH MUMBAI 4.0
                </span>
              </h2>
            </header>

            {/* Wall Camera Viewport */}
            <div
              ref={wallCameraRef}
              className="relative z-20 flex-1 w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pb-3 lg:pb-4 flex items-center justify-center overflow-hidden"
              style={{ willChange: "transform" }}
            >
              {reducedMotion ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full py-6">
                  {schedule.map((item, idx) => (
                    <div key={item.time} className={DESKTOP_GRID_SLOTS[idx]}>
                      <TimelinePoster
                        item={item}
                        index={idx}
                        isActive={true}
                        posterRef={(el) => (desktopPosterRefs.current[idx] = el)}
                        crackRef={(el) => (desktopCrackRefs.current[idx] = el)}
                        impactTargetRef={(el) => (desktopImpactRefs.current[idx] = el)}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {/* DESKTOP: Staggered 3x2 Vice City Poster Wall */}
                  <div className="hidden lg:grid grid-cols-3 grid-rows-2 gap-x-7 gap-y-5 w-full items-center">
                    {schedule.map((item, idx) => (
                      <div key={item.time} className={DESKTOP_GRID_SLOTS[idx]}>
                        <TimelinePoster
                          item={item}
                          index={idx}
                          isActive={activePhase >= idx}
                          posterRef={(el) => (desktopPosterRefs.current[idx] = el)}
                          crackRef={(el) => (desktopCrackRefs.current[idx] = el)}
                          impactTargetRef={(el) => (desktopImpactRefs.current[idx] = el)}
                        />
                      </div>
                    ))}
                  </div>

                  {/* MOBILE / TABLET: Pinned Concrete Wall Rail Centered on Current Impact */}
                  <div
                    ref={mobileViewportRef}
                    className="lg:hidden relative w-full h-full overflow-hidden"
                  >
                    <div
                      ref={mobileTrackRef}
                      className="w-full max-w-[400px] mx-auto transition-transform duration-500 ease-out"
                      style={{ willChange: "transform" }}
                    >
                      <div className="flex flex-col gap-16 py-24">
                        {schedule.map((item, idx) => (
                          <div
                            key={item.time}
                            ref={(el) => (mobileSlotRefs.current[idx] = el)}
                            className="w-full px-1"
                          >
                            <TimelinePoster
                              item={item}
                              index={idx}
                              isActive={activePhase >= idx}
                              posterRef={(el) => (mobilePosterRefs.current[idx] = el)}
                              crackRef={(el) => (mobileCrackRefs.current[idx] = el)}
                              impactTargetRef={(el) => (mobileImpactRefs.current[idx] = el)}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Subtle Wall Footer Status Strip */}
            <div className="relative z-20 px-4 sm:px-8 pb-3.5 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-400 shrink-0 pr-28">
              <span>
                {activePhase >= 0
                  ? `${schedule[activePhase]?.phase} // ${schedule[activePhase]?.time}`
                  : "READY // SCROLL TO ADVANCE"}
              </span>
              <span className="hidden sm:inline text-neutral-500">
                24–25 SEPT 2026 • BVUDET NAVI MUMBAI
              </span>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════
            LAYER 2: CINEMATIC CHARACTER VIDEO INTRO (EXACT SUPPLIED VIDEO)
           ═══════════════════════════════════════════════════════════════ */}
        {!reducedMotion && !videoError && (
          <div
            ref={videoLayerRef}
            className="absolute inset-0 z-30 overflow-hidden bg-black"
            style={{
              transform: "scale(1.14)",
              transformOrigin: "50% 45%",
              willChange: "transform, opacity, filter",
            }}
          >
            <video
              ref={videoRef}
              src="/videos/gemini_generated_video_c7bc8e4d.mp4"
              muted
              playsInline
              preload="auto"
              onError={() => setVideoError(true)}
              className="w-full h-full object-cover"
              style={{ objectPosition: "50% 42%" }}
            />

            {/* Subtle cinematic perimeter vignette (leaves character 100% unobstructed) */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse 75% 75% at 50% 48%, transparent 48%, rgba(8, 6, 12, 0.72) 100%)",
              }}
            />

            {/* Fine analog film grain over opening shot */}
            <div
              className="absolute inset-0 pointer-events-none opacity-[0.09] mix-blend-overlay"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(255,255,255,0.5) 0.6px, transparent 0.6px)",
                backgroundSize: "4px 4px",
              }}
            />
          </div>
        )}

        {/* Whisper-quiet bottom scroll cue outside scaled video layer */}
        {!reducedMotion && !videoError && (
          <div
            ref={scrollHintRef}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 pointer-events-none flex flex-col items-center gap-1 text-[#fff9cb]/90"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.34em] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
              SCROLL TO FIRE
            </span>
            <ChevronDown className="w-4 h-4 animate-bounce text-[#ff2e88]" />
          </div>
        )}

        {/* Reduced-motion accessible video banner */}
        {reducedMotion && !videoError && (
          <div className="max-w-3xl mx-auto px-4 pt-4">
            <video
              src="/videos/gemini_generated_video_c7bc8e4d.mp4"
              muted
              playsInline
              controls
              preload="metadata"
              className="w-full aspect-video object-cover border border-white/20"
            />
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            LAYER 3: BRIEF MUZZLE FLASH + CANVAS BULLET & DEBRIS VFX
           ═══════════════════════════════════════════════════════════════ */}
        {!reducedMotion && (
          <>
            <div
              ref={muzzleFlashRef}
              className="absolute inset-0 z-40 pointer-events-none opacity-0 mix-blend-screen"
              style={{
                background:
                  "radial-gradient(circle at 52% 48%, rgba(255,252,235,0.98) 0%, rgba(255,138,61,0.75) 28%, rgba(255,46,136,0.45) 56%, transparent 82%)",
              }}
              aria-hidden="true"
            />

            <canvas
              ref={vfxCanvasRef}
              className="absolute inset-0 w-full h-full z-50 pointer-events-none"
              aria-hidden="true"
            />
          </>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            LAYER 4: DISCREET AUDIO FX TOGGLE (MUTED BY DEFAULT) & PROGRESS
           ═══════════════════════════════════════════════════════════════ */}
        {!reducedMotion && (
          <>
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={soundEnabled ? "Mute bullet impact audio" : "Unmute bullet impact audio"}
              className="absolute bottom-3.5 right-4 sm:bottom-4 sm:right-6 z-[60] flex items-center gap-1.5 px-3 py-1.5 bg-black/75 hover:bg-black border border-white/15 text-[10px] font-mono uppercase tracking-[0.18em] text-neutral-300 hover:text-white transition-colors cursor-pointer"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#ff2e88]" />
                  <span>FX ON</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-neutral-400" />
                  <span>FX MUTED</span>
                </>
              )}
            </button>

            <div className="absolute bottom-0 inset-x-0 h-[2px] z-[60] bg-white/10 pointer-events-none">
              <div
                ref={progressBarRef}
                className="h-full origin-left bg-gradient-to-r from-[#ff2e88] via-[#ff7b29] to-[#ffd23f]"
                style={{ transform: "scaleX(0)", willChange: "transform" }}
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default Timeline;
