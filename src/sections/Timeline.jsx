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
 * - 0.000 -> 0.145 : Scene 01 (Character intro frames, guns aimed -> firing climax)
 * - 0.145 -> 0.215 : Scene 02 (Muzzle flash, push-in match-cut, Bullet 01 flight)
 * - 0.215 -> 0.890 : Scene 03-04 (6 bullet impacts & vintage poster reveals across the wall)
 * - 0.890 -> 1.000 : Scene 05 (Grand Finale completed wall hold)
 */
const INTRO_FRAME_COUNT = 86; // Covers 0.00s -> 3.55s at 24fps cleanly with zero decoder seek stalls
const INTRO_FRAME_URL = (idx) =>
  `/frames/timeline/frame-${String(idx + 1).padStart(3, "0")}.webp`;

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
  const introCanvasRef = useRef(null);
  const muzzleFlashRef = useRef(null);
  const wallLayerRef = useRef(null);
  const finaleGlowRef = useRef(null);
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
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [scheduleTab, setScheduleTab] = useState("drops");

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
    const introCanvas = introCanvasRef.current;
    const vfxCanvas = vfxCanvasRef.current;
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
      if (finaleGlowRef.current) finaleGlowRef.current.style.opacity = "1";
      setActivePhase(5);
      return;
    }

    let isDestroyed = false;
    let lastProgress = 0;
    let lastTriggeredPhase = -1;
    let shakeAmp = 0;
    let shakeTime = 0;
    let shakeRafId = null;

    // ─── Instant Pre-Decoded Frame Scrubber (Zero MP4 Keyframe Decoder Stalls) ───
    const frames = new Array(INTRO_FRAME_COUNT).fill(null);
    const introCtx = introCanvas
      ? introCanvas.getContext("2d", { alpha: false, desynchronized: true })
      : null;
    const fgCanvas =
      typeof document !== "undefined" ? document.createElement("canvas") : null;
    const fgCtx = fgCanvas ? fgCanvas.getContext("2d") : null;
    let introCW = 0;
    let introCH = 0;
    let currentFrameFloat = 0;
    let drawnFrameIdx = -1;

    const resizeIntroCanvas = () => {
      if (!introCanvas || !introCtx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.25 : 1.5);
      introCW = Math.max(1, introCanvas.clientWidth || window.innerWidth);
      introCH = Math.max(1, introCanvas.clientHeight || window.innerHeight);
      introCanvas.width = Math.round(introCW * dpr);
      introCanvas.height = Math.round(introCH * dpr);
      introCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawnFrameIdx = -1;
    };

    const resolveDecodedFrame = (targetIdx) => {
      const clamped = Math.max(0, Math.min(INTRO_FRAME_COUNT - 1, Math.round(targetIdx)));
      const direct = frames[clamped];
      if (direct && direct.complete && direct.naturalWidth > 0) return direct;
      for (let offset = 1; offset < INTRO_FRAME_COUNT; offset++) {
        const prev = clamped - offset;
        if (prev >= 0 && frames[prev]?.complete && frames[prev].naturalWidth > 0) {
          return frames[prev];
        }
        const next = clamped + offset;
        if (next < INTRO_FRAME_COUNT && frames[next]?.complete && frames[next].naturalWidth > 0) {
          return frames[next];
        }
      }
      return null;
    };

    const drawIntroFrame = (idx, force = false) => {
      if (!introCtx || introCW === 0 || introCH === 0) return;
      const rounded = Math.max(0, Math.min(INTRO_FRAME_COUNT - 1, Math.round(idx)));
      if (!force && rounded === drawnFrameIdx) return;

      const img = resolveDecodedFrame(rounded);
      if (!img) return;

      const imgAspect = img.naturalWidth / img.naturalHeight;
      const canvasAspect = introCW / introCH;
      let drawW = introCW;
      let drawH = introCH;
      let offsetX = 0;
      let offsetY = 0;

      // Desktop / landscape: exact object-cover + objectPosition: "50% 42%" parity.
      // Mobile portrait (< 1.0 aspect): strip baked-in black letterbox bars (y: 7.2%..92.8%),
      // softly extend full-bleed atmospheric sky/road behind, and keep CJ + both oversized pink
      // guns crisp and 100% visible across narrow portrait viewports.
      if (canvasAspect < 1.0) {
        const sy = img.naturalHeight * 0.072;
        const sh = img.naturalHeight * 0.856;
        const frameRatio = rounded / Math.max(1, INTRO_FRAME_COUNT - 1);
        const swPct = 0.58 + 0.1 * frameRatio;
        const sx = img.naturalWidth * ((1 - swPct) * 0.5);
        const sw = img.naturalWidth * swPct;
        const croppedAspect = sw / sh;

        drawW = introCW;
        drawH = Math.min(introCH * 0.72, introCW / croppedAspect);
        offsetX = 0;
        offsetY = (introCH - drawH) * 0.47;

        introCtx.fillStyle = "#09060f";
        introCtx.fillRect(0, 0, introCW, introCH);

        // 1) Color-matched Miami dusk sky-to-asphalt backdrop behind feathered shot (zero pixel smear or box edges)
        const backdropGrad = introCtx.createLinearGradient(0, 0, 0, introCH);
        const fireTint = Math.max(0, (frameRatio - 0.55) / 0.45);
        const topSky = fireTint > 0.05 ? `rgba(${Math.round(48 + 90 * fireTint)}, ${Math.round(42 + 40 * fireTint)}, 38, 1)` : "#252420";
        backdropGrad.addColorStop(0, "#09060e");
        backdropGrad.addColorStop(0.22, topSky);
        backdropGrad.addColorStop(0.55, "#19131d");
        backdropGrad.addColorStop(0.82, "#100b16");
        backdropGrad.addColorStop(1, "#07050b");
        introCtx.fillStyle = backdropGrad;
        introCtx.fillRect(0, 0, introCW, introCH);

        // Soft warm ambient glow behind the action area
        const ambGlow = introCtx.createRadialGradient(
          introCW * 0.5,
          offsetY + drawH * 0.48,
          drawW * 0.08,
          introCW * 0.5,
          offsetY + drawH * 0.5,
          drawW * 0.85
        );
        ambGlow.addColorStop(0, fireTint > 0.05 ? `rgba(255, 165, 85, ${(0.28 * fireTint).toFixed(2)})` : "rgba(180, 155, 110, 0.14)");
        ambGlow.addColorStop(0.6, "rgba(180, 45, 115, 0.09)");
        ambGlow.addColorStop(1, "rgba(7, 5, 11, 0)");
        introCtx.fillStyle = ambGlow;
        introCtx.fillRect(0, 0, introCW, introCH);

        // 2) Crisp center character & dual pink guns, smoothly feathered into the backdrop
        if (fgCanvas && fgCtx) {
          const curDpr = introCW > 0 ? introCanvas.width / introCW : 1;
          const fw = Math.max(1, Math.round(drawW * curDpr));
          const fh = Math.max(1, Math.round(drawH * curDpr));
          if (fgCanvas.width !== fw || fgCanvas.height !== fh) {
            fgCanvas.width = fw;
            fgCanvas.height = fh;
          }
          fgCtx.globalCompositeOperation = "source-over";
          fgCtx.clearRect(0, 0, fw, fh);
          fgCtx.drawImage(img, sx, sy, sw, sh, 0, 0, fw, fh);
          fgCtx.globalCompositeOperation = "destination-in";
          const maskGrad = fgCtx.createLinearGradient(0, 0, 0, fh);
          maskGrad.addColorStop(0, "rgba(0,0,0,0)");
          maskGrad.addColorStop(0.18, "rgba(0,0,0,1)");
          maskGrad.addColorStop(0.82, "rgba(0,0,0,1)");
          maskGrad.addColorStop(1, "rgba(0,0,0,0)");
          fgCtx.fillStyle = maskGrad;
          fgCtx.fillRect(0, 0, fw, fh);
          fgCtx.globalCompositeOperation = "source-over";

          introCtx.drawImage(fgCanvas, offsetX, offsetY, drawW, drawH);
        } else {
          introCtx.drawImage(img, sx, sy, sw, sh, offsetX, offsetY, drawW, drawH);
        }
      } else {
        if (imgAspect > canvasAspect) {
          drawH = introCH;
          drawW = introCH * imgAspect;
          offsetX = (introCW - drawW) * 0.5;
        } else {
          drawW = introCW;
          drawH = introCW / imgAspect;
          offsetY = (introCH - drawH) * 0.42;
        }
        introCtx.drawImage(img, offsetX, offsetY, drawW, drawH);
      }
      drawnFrameIdx = rounded;
    };

    // Priority preloader: frame 0 first -> sparse every-4th frames -> remaining in-betweens
    let preloadStarted = false;
    const loadSingleFrame = (i) =>
      new Promise((resolve) => {
        if (isDestroyed || frames[i]) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          frames[i] = img;
          if (i === 0 || Math.abs(currentFrameFloat - i) <= 2) {
            drawIntroFrame(currentFrameFloat, true);
          }
          if (typeof img.decode === "function") {
            img.decode().catch(() => {}).finally(resolve);
          } else {
            resolve();
          }
        };
        img.onerror = () => resolve();
        img.src = INTRO_FRAME_URL(i);
      });

    const startFramePreload = () => {
      if (preloadStarted || isDestroyed) return;
      preloadStarted = true;

      const keyOrder = [];
      const fillOrder = [];
      for (let i = 1; i < INTRO_FRAME_COUNT; i++) {
        if (i % 4 === 0) keyOrder.push(i);
        else fillOrder.push(i);
      }
      const queue = [...keyOrder, ...fillOrder];

      let cursor = 0;
      const CONCURRENCY = typeof window !== "undefined" && window.innerWidth < 768 ? 3 : 6;
      const worker = async () => {
        while (!isDestroyed && cursor < queue.length) {
          const nextIdx = queue[cursor++];
          await loadSingleFrame(nextIdx);
        }
      };
      for (let w = 0; w < CONCURRENCY; w++) {
        worker();
      }
    };

    resizeIntroCanvas();
    loadSingleFrame(0).then(() => {
      drawIntroFrame(0, true);
    });

    // Preload timeline frames smoothly once user approaches #timeline (avoids starving Hero on mobile)
    let preloadObserver = null;
    if (typeof IntersectionObserver !== "undefined") {
      preloadObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            startFramePreload();
            preloadObserver?.disconnect();
          }
        },
        { rootMargin: "1800px 0px" }
      );
      preloadObserver.observe(section);
    }
    const preloadTimer = setTimeout(startFramePreload, 3200);

    // ─── Initialize On-Demand Canvas VFX Engine ───
    let vfx = null;
    if (vfxCanvas) {
      vfx = new TimelineVfxEngine(vfxCanvas);
      vfx.resize();
    }

    // ─── Pre-Cached Geometry (Zero Layout Thrashing During Scroll) ───
    let cachedDesktopPts = [];
    let cachedCameraCenter = { x: 0, y: 0 };
    let cachedMobilePts = [];
    let cachedMobileTargetsY = [];
    let cachedCanvasSize = { w: window.innerWidth, h: window.innerHeight };

    const measureLayoutGeometry = () => {
      if (!vfxCanvas) return;
      const cRect = vfxCanvas.getBoundingClientRect();
      cachedCanvasSize = {
        w: Math.max(1, cRect.width),
        h: Math.max(1, cRect.height),
      };

      const camEl = wallCameraRef.current;
      const prevCamTransform = camEl ? camEl.style.transform : "";
      if (camEl) {
        camEl.style.transform = "translate3d(0, 0, 0) scale(1)";
        const camRect = camEl.getBoundingClientRect();
        cachedCameraCenter = {
          x: camRect.left - cRect.left + camRect.width * 0.5,
          y: camRect.top - cRect.top + camRect.height * 0.5,
        };
      }

      cachedDesktopPts = SHOT_WINDOWS.map((_, idx) => {
        const el = desktopImpactRefs.current[idx];
        if (!el) return { x: cachedCanvasSize.w * 0.5, y: cachedCanvasSize.h * 0.5 };
        const r = el.getBoundingClientRect();
        return {
          x: r.left - cRect.left + r.width * 0.5,
          y: r.top - cRect.top + r.height * 0.5,
        };
      });

      if (camEl) {
        camEl.style.transform = prevCamTransform;
      }

      const mobVp = mobileViewportRef.current;
      const mobTrack = mobileTrackRef.current;
      if (mobVp && mobTrack) {
        const vpRect = mobVp.getBoundingClientRect();
        const vpH = mobVp.clientHeight || vpRect.height;
        const prevTrackTransform = mobTrack.style.transform;
        mobTrack.style.transform = "translate3d(0, 0, 0)";

        cachedMobileTargetsY = mobileSlotRefs.current.map((slotEl) => {
          if (!slotEl) return 0;
          const slotCenter = slotEl.offsetTop + slotEl.offsetHeight * 0.5;
          return vpH * 0.5 - slotCenter;
        });

        cachedMobilePts = SHOT_WINDOWS.map((_, idx) => {
          const el = mobileImpactRefs.current[idx];
          if (!el) return { x: cachedCanvasSize.w * 0.5, y: cachedCanvasSize.h * 0.5 };
          const r = el.getBoundingClientRect();
          const targetY = cachedMobileTargetsY[idx] || 0;
          return {
            x: r.left - cRect.left + r.width * 0.5,
            y: r.top - cRect.top + r.height * 0.5 + targetY,
          };
        });

        mobTrack.style.transform = prevTrackTransform;
      }
    };

    const getImpactPoint = (phaseIdx, isDesktop, camX, camY, camScale) => {
      if (isDesktop) {
        const base = cachedDesktopPts[phaseIdx];
        if (!base) return { x: cachedCanvasSize.w * 0.5, y: cachedCanvasSize.h * 0.5 };
        return {
          x: cachedCameraCenter.x + (base.x - cachedCameraCenter.x) * camScale + camX,
          y: cachedCameraCenter.y + (base.y - cachedCameraCenter.y) * camScale + camY,
        };
      }
      const mobBase = cachedMobilePts[phaseIdx];
      return mobBase || { x: cachedCanvasSize.w * 0.5, y: cachedCanvasSize.h * 0.5 };
    };

    let resizeTimer = null;
    const handleResize = () => {
      resizeIntroCanvas();
      drawIntroFrame(currentFrameFloat, true);
      if (vfx) vfx.resize();
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!isDestroyed) {
          measureLayoutGeometry();
          ScrollTrigger.refresh();
        }
      }, 120);
    };
    window.addEventListener("resize", handleResize);

    // ─── On-Demand Camera Shake Loop (Sleeps at 0% CPU when idle) ───
    let prevShakeTick = performance.now();
    const runShakeTick = (now) => {
      if (isDestroyed) return;
      const dt = Math.min(0.05, Math.max(0.004, (now - prevShakeTick) / 1000));
      prevShakeTick = now;

      if (wallShakeRef.current && shakeAmp > 0.15) {
        shakeTime += dt * 42;
        const sx = Math.sin(shakeTime * 1.9) * shakeAmp;
        const sy = Math.cos(shakeTime * 2.3) * shakeAmp * 0.72;
        const sr = Math.sin(shakeTime * 1.4) * (shakeAmp * 0.045);
        wallShakeRef.current.style.transform = `translate3d(${sx.toFixed(2)}px, ${sy.toFixed(2)}px, 0) rotate(${sr.toFixed(2)}deg)`;
        shakeAmp *= Math.pow(0.025, dt);
        shakeRafId = requestAnimationFrame(runShakeTick);
      } else {
        shakeAmp = 0;
        shakeRafId = null;
        if (wallShakeRef.current) {
          wallShakeRef.current.style.transform = "translate3d(0, 0, 0) rotate(0deg)";
        }
      }
    };

    const startShake = (amp) => {
      shakeAmp = Math.max(shakeAmp, amp);
      shakeTime = 0;
      if (!shakeRafId) {
        prevShakeTick = performance.now();
        shakeRafId = requestAnimationFrame(runShakeTick);
      }
    };

    const triggerImpact = (phaseIdx, isDesktop, camX, camY, camScale) => {
      const win = SHOT_WINDOWS[phaseIdx];
      if (!win || !vfx) return;
      const pt = getImpactPoint(phaseIdx, isDesktop, camX, camY, camScale);
      vfx.spawnImpact(pt.x, pt.y, {
        intensity: win.intensity,
        accent: getPosterAccent(phaseIdx),
        isFinale: phaseIdx === 5,
        isTransition: phaseIdx === 0,
      });
      startShake(win.shake);
      timelineAudio.playShotAndImpact(win.intensity);
    };

    // Initial measurement once fonts/layout settle
    measureLayoutGeometry();

    // Master update driven deterministically by ScrollTrigger progress (0..1)
    const applyMasterState = (p) => {
      const goingForward = p >= lastProgress;
      lastProgress = p;

      const isDesktop = window.innerWidth >= 1024;
      const cW = cachedCanvasSize.w;
      const cH = cachedCanvasSize.h;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      if (scrollHintRef.current) {
        const hintAlpha = 1 - smoothstep(0.015, 0.06, p);
        scrollHintRef.current.style.opacity = hintAlpha.toFixed(3);
      }

      // Map 0.00 -> 0.195 instantaneously across 86 pre-decoded frames (zero seek lag)
      const videoNorm = smoothstep(0.0, 0.195, p);
      currentFrameFloat = videoNorm * (INTRO_FRAME_COUNT - 1);
      if (p < 0.22) {
        drawIntroFrame(currentFrameFloat);
      }

      const transitionOut = smoothstep(0.145, 0.21, p);
      if (videoLayerRef.current) {
        const isPortrait = introCH > introCW;
        const baseScale = isPortrait ? 1.0 : 1.14;
        const introScale =
          baseScale + smoothstep(0.0, 0.145, p) * 0.06 + transitionOut * 0.36;
        const vidOpacity = 1 - transitionOut;
        videoLayerRef.current.style.opacity = vidOpacity.toFixed(3);
        videoLayerRef.current.style.transform = `scale(${introScale.toFixed(3)})`;
        videoLayerRef.current.style.pointerEvents = vidOpacity > 0.05 ? "auto" : "none";
      }

      if (muzzleFlashRef.current) {
        const flashIn = smoothstep(0.125, 0.155, p);
        const flashOut = 1 - smoothstep(0.155, 0.205, p);
        const flashOpacity = Math.min(flashIn, flashOut) * 0.92;
        muzzleFlashRef.current.style.opacity = flashOpacity.toFixed(3);
      }

      const wallIn = smoothstep(0.14, 0.205, p);
      if (wallLayerRef.current) {
        wallLayerRef.current.style.opacity = wallIn.toFixed(3);
      }
      if (wallHeaderRef.current) {
        const headerIn = smoothstep(0.18, 0.235, p);
        wallHeaderRef.current.style.opacity = headerIn.toFixed(3);
        wallHeaderRef.current.style.transform = `translate3d(0, ${((1 - headerIn) * 14).toFixed(1)}px, 0)`;
      }

      let currentPhase = -1;
      for (let i = 0; i < SHOT_WINDOWS.length; i++) {
        if (p >= SHOT_WINDOWS[i].impact) {
          currentPhase = i;
        }
      }

      let camX = 0;
      let camY = 0;
      let camScale = 1;

      if (isDesktop) {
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
      } else if (mobileTrackRef.current) {
        if (wallCameraRef.current) {
          wallCameraRef.current.style.transform = "translate3d(0, 0, 0) scale(1)";
        }
        let focusIdx = Math.max(0, currentPhase);
        for (let i = 0; i < SHOT_WINDOWS.length; i++) {
          if (p >= SHOT_WINDOWS[i].travelStart && p < SHOT_WINDOWS[i].impact) {
            focusIdx = i;
            break;
          }
        }
        const targetY = cachedMobileTargetsY[focusIdx] ?? 0;
        mobileTrackRef.current.style.transform = `translate3d(0, ${targetY.toFixed(1)}px, 0)`;
      }

      const projectiles = [];
      for (let i = 0; i < SHOT_WINDOWS.length; i++) {
        const win = SHOT_WINDOWS[i];

        if (p >= win.travelStart && p < win.impact) {
          const flightP = clamp01((p - win.travelStart) / (win.impact - win.travelStart));
          const targetPt = getImpactPoint(i, isDesktop, camX, camY, camScale);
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
          triggerImpact(idx, isDesktop, camX, camY, camScale);
        }
      }
      lastTriggeredPhase = currentPhase;

      // Only update React when discrete phase changes (max 6 times total)
      setActivePhase((prev) => (prev === currentPhase ? prev : currentPhase));

      // Drive Finale ambient neon glow via direct GPU opacity (zero React re-renders!)
      if (finaleGlowRef.current) {
        const glowVal = p >= 0.855 ? smoothstep(0.855, 0.91, p) : 0;
        finaleGlowRef.current.style.opacity = glowVal.toFixed(3);
      }

      if (vfx) {
        vfx.setScrollProjectiles(projectiles);
      }
    };

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: () => (window.innerWidth >= 1024 ? "+=580%" : "+=300%"),
      pin: true,
      scrub: 0.32,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onToggle: (self) => {
        if (self.isActive) startFramePreload();
        if (vfx) vfx.setActive(self.isActive);
      },
      onRefresh: () => {
        measureLayoutGeometry();
      },
      onUpdate: (self) => {
        if (isDestroyed) return;
        applyMasterState(self.progress);
      },
    });

    applyMasterState(st.progress || 0);

    const refreshTimer = setTimeout(() => {
      if (!isDestroyed) {
        measureLayoutGeometry();
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      }
    }, 100);

    return () => {
      isDestroyed = true;
      preloadObserver?.disconnect();
      clearTimeout(preloadTimer);
      clearTimeout(refreshTimer);
      if (resizeTimer) clearTimeout(resizeTimer);
      if (shakeRafId) cancelAnimationFrame(shakeRafId);
      window.removeEventListener("resize", handleResize);
      if (vfx) {
        vfx.stop();
        vfx.clear();
      }
      st.kill();
    };
  }, [reducedMotion]);

  const schedule = HACKATHON_DETAILS.schedule;
  const detailed = HACKATHON_DETAILS.detailedSchedule;
  const featureDrops = HACKATHON_DETAILS.featureDrops || [];
  const journey = HACKATHON_DETAILS.participantJourney || [];

  const activeScheduleRows =
    scheduleTab === "day1"
      ? detailed?.day1 || []
      : scheduleTab === "overnight"
      ? detailed?.overnight || []
      : scheduleTab === "day2"
      ? detailed?.day2 || []
      : [];

  return (
    <>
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
          <ConcreteWallBackdrop />

          {/* GPU-Composited Grand Finale Neon Intensification Overlay */}
          <div
            ref={finaleGlowRef}
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none opacity-0"
            style={{
              willChange: "opacity",
              backgroundImage: `
                radial-gradient(ellipse 45% 40% at 8% 15%, rgba(255, 46, 136, 0.12) 0%, transparent 70%),
                radial-gradient(ellipse 40% 38% at 92% 24%, rgba(230, 57, 70, 0.12) 0%, transparent 70%),
                radial-gradient(ellipse 52% 44% at 52% 82%, rgba(106, 61, 240, 0.18) 0%, transparent 72%),
                radial-gradient(ellipse 35% 32% at 82% 86%, rgba(25, 181, 165, 0.1) 0%, transparent 70%)
              `,
            }}
          />

          {/* Wall Shake & Camera Pan Wrapper */}
          <div
            ref={wallShakeRef}
            className="relative z-10 w-full h-full flex flex-col justify-between"
            style={{ willChange: "transform" }}
          >
            {/* Compact Stenciled Wall Header — clears top floating NavBar */}
            <header
              ref={wallHeaderRef}
              className="relative z-20 pt-20 sm:pt-20 md:pt-22 pb-2 px-4 text-center opacity-0 shrink-0"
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
                      <div className="flex flex-col gap-10 py-14 sm:gap-16 sm:py-24">
                        {schedule.map((item, idx) => (
                          <div
                            key={item.time}
                            ref={(el) => (mobileSlotRefs.current[idx] = el)}
                            className="w-full px-3 sm:px-1"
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
            <div className="relative z-20 px-4 sm:px-8 pb-3.5 flex items-center justify-between text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.16em] sm:tracking-[0.2em] text-neutral-400 shrink-0 pr-32">
              <span>
                {activePhase >= 0
                  ? `${schedule[activePhase]?.phase} // ${schedule[activePhase]?.time}`
                  : "READY // SCROLL TO ADVANCE"}
              </span>
              <span className="hidden sm:inline text-neutral-500">
                27–28 FEBRUARY 2027 • BVUDET, NAVI MUMBAI
              </span>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════
            LAYER 2: INSTANT PRE-DECODED CHARACTER INTRO FRAME SCRUBBER
           ═══════════════════════════════════════════════════════════════ */}
        {!reducedMotion && (
          <div
            ref={videoLayerRef}
            className="absolute inset-0 z-30 overflow-hidden bg-black"
            style={{
              transform: "scale(1)",
              transformOrigin: "50% 45%",
              willChange: "transform, opacity",
            }}
          >
            <canvas
              ref={introCanvasRef}
              className="w-full h-full block"
              aria-hidden="true"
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
              className="absolute inset-0 pointer-events-none opacity-[0.08]"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(255,255,255,0.5) 0.6px, transparent 0.6px)",
                backgroundSize: "4px 4px",
              }}
            />
          </div>
        )}

        {/* Whisper-quiet bottom scroll cue outside scaled intro layer */}
        {!reducedMotion && (
          <div
            ref={scrollHintRef}
            className="absolute bottom-14 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 pointer-events-none flex flex-col items-center gap-1 text-[#fff9cb]/90"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.34em] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
              SCROLL TO FIRE
            </span>
            <ChevronDown className="w-4 h-4 animate-bounce text-[#ff2e88]" />
          </div>
        )}

        {/* Reduced-motion accessible video banner */}
        {reducedMotion && (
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
              className="absolute bottom-3 right-3 sm:bottom-4 sm:right-6 z-[60] flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 bg-black/80 hover:bg-black border border-white/15 text-[10px] font-mono uppercase tracking-[0.18em] text-neutral-300 hover:text-white transition-colors cursor-pointer"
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

    {/* ═══════════════════════════════════════════════════════════════
        FULL 36-HOUR SCHEDULE, 4 FEATURE DROPS & 10-STEP JOURNEY DOSSIER
       ═══════════════════════════════════════════════════════════════ */}
    <section
      id="full-schedule"
      aria-label="Official 36-Hour Schedule, 4 Feature Drops and Participant Journey"
      className="relative z-30 bg-[#08070d] border-t border-white/10 py-14 sm:py-20 px-4 sm:px-6 md:px-12"
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <span className="tag !rotate-0 mb-2 text-[10px] sm:text-xs px-3.5 py-1 uppercase font-bold inline-flex items-center gap-2 bg-[#ffd23f] text-black shadow-[3px_3px_0px_#000]">
            27–28 FEBRUARY 2027 • 36 CONTINUOUS HOURS
          </span>
          <h2 className="d text-3xl sm:text-5xl text-white tracking-tight mt-2">
            FULL SCHEDULE &amp; <span className="g">FEATURE DROPS</span>
          </h2>
          <p className="font-inter text-xs sm:text-sm text-zinc-300 mt-2 max-w-2xl mx-auto">
            Every team receives <strong className="text-[#ffd23f]">4 mandatory Feature Drops</strong> shaped around its own project — keep your architecture modular, divide work clearly, and leave room for change.
          </p>
        </div>

        {/* Interactive Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {[
            { id: "drops", label: "4 FEATURE DROPS" },
            { id: "day1", label: "DAY 1 • 27 FEB" },
            { id: "overnight", label: "OVERNIGHT" },
            { id: "day2", label: "DAY 2 • 28 FEB" },
            { id: "journey", label: "10-STEP JOURNEY" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setScheduleTab(tab.id)}
              className={`px-3.5 sm:px-4 py-2 rounded-full font-mono text-[11px] font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                scheduleTab === tab.id
                  ? "bg-[#e63946] text-white border-black shadow-[3px_3px_0px_#ffd23f]"
                  : "bg-[#12101f] text-zinc-300 border-white/15 hover:text-white hover:border-white/40"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Panel Content */}
        {scheduleTab === "drops" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featureDrops.map((fd, idx) => (
              <div
                key={fd.id}
                className="rounded-xl bg-[#131022] border-2 border-black p-5 shadow-[5px_5px_0px_#e63946] flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block font-mono text-[10px] font-black uppercase tracking-widest bg-[#ffd23f] text-black px-2 py-0.5 rounded mb-3">
                    {fd.hour} • MANDATORY
                  </span>
                  <h3 className="font-round-bold text-xl font-black uppercase text-white">
                    {fd.drop}
                  </h3>
                  <p className="font-mono text-xs text-[#ff3d8b] font-bold mt-1">
                    {fd.time}
                  </p>
                </div>
                <p className="font-inter text-sm text-zinc-200 mt-4 pt-3 border-t border-white/10">
                  <strong className="text-[#fff9cb]">0{idx + 1}.</strong> {fd.ask}
                </p>
              </div>
            ))}
          </div>
        )}

        {scheduleTab === "journey" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {journey.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl bg-[#131022] border border-white/15 p-4 shadow-[4px_4px_0px_#000]"
                >
                  <span className="font-anton text-2xl text-[#ffd23f] leading-none block">
                    {item.step}
                  </span>
                  <h3 className="font-round-bold text-sm font-black uppercase text-white mt-1.5">
                    {item.title}
                  </h3>
                  <p className="font-inter text-xs text-zinc-300 mt-1 leading-snug">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-center text-xs font-inter text-zinc-400 bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 max-w-3xl mx-auto">
              <strong className="text-[#ffd23f]">About pre-event submissions:</strong> The presentation and progress video are expected from every team and both carry marks in the final evaluation. Missing either will <strong>not</strong> disqualify your team, but you will lose the marks attached to it.
            </p>
          </div>
        )}

        {(scheduleTab === "day1" || scheduleTab === "overnight" || scheduleTab === "day2") && (
          <div className="max-w-4xl mx-auto rounded-2xl bg-[#110e1d] border-2 border-black overflow-hidden shadow-[8px_8px_0px_#e63946]">
            <div className="divide-y divide-white/10">
              {activeScheduleRows.map((row) => (
                <div
                  key={`${row.time}-${row.activity}`}
                  className={`flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 px-4 sm:px-6 py-3.5 ${
                    row.highlight === "drop"
                      ? "bg-[#e63946]/18 border-l-4 border-[#e63946]"
                      : row.highlight === "milestone"
                      ? "bg-[#ffd23f]/10 border-l-4 border-[#ffd23f]"
                      : row.highlight === "meal"
                      ? "bg-[#19b5a5]/10 border-l-4 border-[#19b5a5]"
                      : "border-l-4 border-transparent"
                  }`}
                >
                  <span className="font-mono text-xs sm:text-sm font-black text-[#ffd23f] sm:w-44 shrink-0">
                    {row.time}
                  </span>
                  <span className="font-inter text-xs sm:text-sm text-zinc-100 font-medium flex-1">
                    {row.activity}
                  </span>
                  {row.highlight === "drop" && (
                    <span className="self-start sm:self-auto text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded bg-[#e63946] text-white shrink-0">
                      FEATURE DROP
                    </span>
                  )}
                  {row.highlight === "meal" && (
                    <span className="self-start sm:self-auto text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded bg-[#19b5a5]/25 text-[#4ade80] border border-[#19b5a5]/40 shrink-0">
                      MEAL INCLUDED
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
    </>
  );
};

export default Timeline;
