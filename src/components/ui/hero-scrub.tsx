"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Zap } from "lucide-react"

gsap.registerPlugin(ScrollTrigger)

export interface HeroScrubProps {
  topHeading?: string
  bottomHeading?: string
  badge?: string
  subtitle?: string
  ctaLabel?: string
  onCtaClick?: () => void
  frameCount?: number
  frameUrl?: (index: number) => string
  aspectRatio?: number
  className?: string
}

const DEFAULT_FRAME_COUNT = 181
const defaultFrameUrl = (index: number) =>
  `/frames/college/frame-${String(index + 1).padStart(3, "0")}.webp`

export function HeroScrub({
  topHeading = "LEONIDA",
  bottomHeading = "KEYS",
  badge = "ARENA EXPERIENCE • 36H NON-STOP WAR ROOM",
  subtitle = "36H NON-STOP WAR ROOM • BVUDET NM CAMPUS",
  ctaLabel = "EXPLORE 36H ARENA PERKS & SWAG",
  onCtaClick,
  frameCount = DEFAULT_FRAME_COUNT,
  frameUrl = defaultFrameUrl,
  aspectRatio = 16 / 9,
  className = "",
}: HeroScrubProps) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const frameBoxRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const topTitleRef = useRef<HTMLDivElement>(null)
  const bottomTitleRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)

  const framesRef = useRef<(HTMLImageElement | null)[]>(
    new Array(frameCount).fill(null)
  )
  const currentFrameRef = useRef(0)
  const rafDrawRef = useRef<number | null>(null)
  const preloadingStartedRef = useRef(false)

  const [firstFrameReady, setFirstFrameReady] = useState(false)
  const [loadedCount, setLoadedCount] = useState(1)

  // Find closest already-decoded frame so scrubbing never flickers blank
  const resolveDecodedFrame = useCallback(
    (targetIdx: number): HTMLImageElement | null => {
      const cache = framesRef.current
      const clamped = Math.max(0, Math.min(frameCount - 1, Math.round(targetIdx)))
      const direct = cache[clamped]
      if (direct && direct.complete && direct.naturalWidth > 0) {
        return direct
      }
      for (let offset = 1; offset < frameCount; offset++) {
        const prev = clamped - offset
        if (prev >= 0) {
          const imgPrev = cache[prev]
          if (imgPrev && imgPrev.complete && imgPrev.naturalWidth > 0) return imgPrev
        }
        const next = clamped + offset
        if (next < frameCount) {
          const imgNext = cache[next]
          if (imgNext && imgNext.complete && imgNext.naturalWidth > 0) return imgNext
        }
      }
      return null
    },
    [frameCount]
  )

  const drawFrame = useCallback(
    (frameIndex: number) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext("2d")
      if (!ctx) return

      const img = resolveDecodedFrame(frameIndex)
      if (!img) return

      const cw = canvas.width
      const ch = canvas.height
      if (cw === 0 || ch === 0) return

      // Draw image preserving aspect ratio (cover fill inside 16:9 canvas box)
      const imgAspect = img.naturalWidth / img.naturalHeight
      const canvasAspect = cw / ch
      let drawW = cw
      let drawH = ch
      let offsetX = 0
      let offsetY = 0

      if (imgAspect > canvasAspect) {
        drawH = ch
        drawW = ch * imgAspect
        offsetX = (cw - drawW) / 2
      } else {
        drawW = cw
        drawH = cw / imgAspect
        offsetY = (ch - drawH) / 2
      }

      ctx.clearRect(0, 0, cw, ch)
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH)
    },
    [resolveDecodedFrame]
  )

  const scheduleDraw = useCallback(
    (frameIndex: number) => {
      currentFrameRef.current = frameIndex
      if (rafDrawRef.current !== null) return
      rafDrawRef.current = requestAnimationFrame(() => {
        rafDrawRef.current = null
        drawFrame(currentFrameRef.current)
      })
    },
    [drawFrame]
  )

  // Load first frame immediately, then progressively preload remaining frames in small batches
  useEffect(() => {
    framesRef.current = new Array(frameCount).fill(null)
    preloadingStartedRef.current = false

    let cancelled = false

    const loadSingleFrame = (idx: number): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled) {
          resolve()
          return
        }
        const existing = framesRef.current[idx]
        if (existing && existing.complete && existing.naturalWidth > 0) {
          resolve()
          return
        }
        const img = new Image()
        img.decoding = "async"
        img.onload = () => {
          if (cancelled) return
          framesRef.current[idx] = img
          if (idx === 0) {
            setFirstFrameReady(true)
            drawFrame(0)
          }
          setLoadedCount((prev) => Math.min(frameCount, prev + 1))
          resolve()
        }
        img.onerror = () => resolve()
        img.src = frameUrl(idx)
      })

    // Priority load: first frame + every 10th keyframe immediately for instant scrub coverage
    const startProgressivePreload = async () => {
      if (preloadingStartedRef.current || cancelled) return
      preloadingStartedRef.current = true

      await loadSingleFrame(0)

      const isMobileViewport = typeof window !== "undefined" && window.innerWidth < 768
      const stride = isMobileViewport ? 6 : 12
      const priorityIndices: number[] = []
      const remainingIndices: number[] = []
      for (let i = 1; i < frameCount; i++) {
        if (i % stride === 0) priorityIndices.push(i)
        else if (!isMobileViewport || i % 2 === 0) remainingIndices.push(i)
      }

      const batchSize = isMobileViewport ? 3 : 6
      const runBatches = async (indices: number[]) => {
        for (let i = 0; i < indices.length; i += batchSize) {
          if (cancelled) break
          const chunk = indices.slice(i, i + batchSize)
          await Promise.all(chunk.map((idx) => loadSingleFrame(idx)))
        }
      }

      await runBatches(priorityIndices)
      await runBatches(remainingIndices)
    }

    // Immediate frame 0 so initial render is crisp
    loadSingleFrame(0)

    const el = sectionRef.current
    if (!el || typeof IntersectionObserver === "undefined") {
      startProgressivePreload()
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            startProgressivePreload()
            observer.disconnect()
          }
        },
        { rootMargin: "900px 0px" }
      )
      observer.observe(el)
      return () => {
        cancelled = true
        observer.disconnect()
        if (rafDrawRef.current !== null) cancelAnimationFrame(rafDrawRef.current)
        framesRef.current.forEach((im) => {
          if (im) im.src = ""
        })
        framesRef.current = []
      }
    }

    return () => {
      cancelled = true
      if (rafDrawRef.current !== null) cancelAnimationFrame(rafDrawRef.current)
      framesRef.current.forEach((im) => {
        if (im) im.src = ""
      })
      framesRef.current = []
    }
  }, [frameCount, frameUrl, drawFrame])

  // ResizeObserver keeps canvas buffer sharp across desktop, tablet, mobile, and GSAP refresh
  useEffect(() => {
    const canvas = canvasRef.current
    const box = frameBoxRef.current
    if (!canvas || !box) return

    const syncCanvasSize = () => {
      const rect = box.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      const isMobile = window.innerWidth < 768
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 2)
      const targetW = isMobile
        ? Math.min(1280, Math.max(540, Math.round(rect.width * dpr * 1.2)))
        : Math.min(1920, Math.max(960, Math.round(rect.width * dpr * 1.45)))
      const targetH = Math.round(targetW / aspectRatio)
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW
        canvas.height = targetH
      }
      drawFrame(currentFrameRef.current)
    }

    syncCanvasSize()
    const ro = new ResizeObserver(syncCanvasSize)
    ro.observe(box)
    window.addEventListener("resize", syncCanvasSize)

    return () => {
      ro.disconnect()
      window.removeEventListener("resize", syncCanvasSize)
    }
  }, [aspectRatio, drawFrame])

  // GSAP ScrollTrigger 4-stage cinematic animation
  useEffect(() => {
    const section = sectionRef.current
    const frameBox = frameBoxRef.current
    const topEl = topTitleRef.current
    const bottomEl = bottomTitleRef.current
    if (!section || !frameBox || !topEl || !bottomEl) return

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const ctx = gsap.context(() => {
      // Initial Stage 1 states
      gsap.set(topEl, { x: 0, opacity: 1 })
      gsap.set(bottomEl, { x: 0, opacity: 1 })
      gsap.set(frameBox, { scale: 1, borderRadius: "1rem" })

      if (prefersReduced) {
        // Accessible fallback: scrub frame index only without large motion/scaling
        ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            const idx = Math.round(self.progress * (frameCount - 1))
            scheduleDraw(idx)
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress})`
            }
          },
        })
        return
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.65,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            // Synchronize WebP frame sequence smoothly across total scroll progress (0..1)
            const frameProgress = gsap.utils.clamp(
              0,
              1,
              (self.progress - 0.06) / 0.88
            )
            const idx = Math.round(frameProgress * (frameCount - 1))
            scheduleDraw(idx)
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress})`
            }
          },
        },
      })

      // Responsive target expansion scale so frame fills nearly full screen without stretching aspect ratio
      const computeExpandScale = () => {
        const w = frameBox.offsetWidth || 640
        const h = frameBox.offsetHeight || 360
        const maxW = window.innerWidth * 0.92
        const maxH = window.innerHeight * 0.78
        return Math.max(1.12, Math.min(maxW / w, maxH / h))
      }

      // Stage 2 (0.0 -> 0.30): Expand frame, slide top heading left, bottom heading right
      tl.to(
        topEl,
        {
          x: "-42vw",
          opacity: 0,
          ease: "power2.inOut",
          duration: 0.28,
        },
        0.04
      )
      tl.to(
        bottomEl,
        {
          x: "42vw",
          opacity: 0,
          ease: "power2.inOut",
          duration: 0.28,
        },
        0.04
      )
      tl.to(
        frameBox,
        {
          scale: computeExpandScale,
          borderRadius: "1.25rem",
          boxShadow:
            "0 40px 110px rgba(0, 0, 0, 0.94), 0 0 0 3px rgba(255, 249, 203, 0.92), 0 0 56px rgba(255, 210, 63, 0.34)",
          ease: "power2.inOut",
          duration: 0.32,
        },
        0.06
      )

      // Stage 3 (0.38 -> 0.72): Hold full-screen immersion while college drone footage scrubs smoothly
      tl.to({}, { duration: 0.34 })

      // Stage 4 (0.72 -> 1.0): Reverse expansion back to rectangular card & return headings into view
      tl.to(
        frameBox,
        {
          scale: 1,
          borderRadius: "1rem",
          boxShadow:
            "0 30px 90px rgba(0, 0, 0, 0.92), 0 0 0 3px rgba(255, 249, 203, 0.9), 0 0 42px rgba(255, 210, 63, 0.28)",
          ease: "power2.inOut",
          duration: 0.26,
        },
        0.72
      )
      tl.to(
        topEl,
        {
          x: 0,
          opacity: 1,
          ease: "power2.out",
          duration: 0.24,
        },
        0.76
      )
      tl.to(
        bottomEl,
        {
          x: 0,
          opacity: 1,
          ease: "power2.out",
          duration: 0.24,
        },
        0.76
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [frameCount, scheduleDraw])

  const loadPercent = Math.round((loadedCount / frameCount) * 100)

  return (
    <section
      ref={sectionRef}
      id="college-arena"
      aria-label="Leonida Keys — BVUDET NM Campus Arena Experience"
      className={`relative w-full h-[185vh] sm:h-[260vh] lg:h-[340vh] z-20 ${className}`}
      style={{
        background:
          "linear-gradient(180deg, #07060f 0%, #151029 22%, #1d173d 54%, #151029 82%, #07060f 100%)",
      }}
    >
      {/* Sticky Full-Screen Container with Tropical Map Table Background */}
      <div
        className="sticky top-0 h-dvh w-full overflow-hidden flex flex-col items-center justify-center pt-20 sm:pt-16 pb-6 px-4 sm:px-8"
        ref={stickyRef}
      >
        {/* Background Map Image + Controlled Vignette so College Video Remains the Bright Highlight */}
        <img
          src="/images/leonida-map-bg.webp"
          alt="Leonida Keys Vintage Coastal Map Table"
          draggable="false"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center md:scale-[1.03] brightness-[0.82] contrast-[1.06] select-none"
        />
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              "linear-gradient(180deg, rgba(7,6,15,0.82) 0%, rgba(7,6,15,0.28) 28%, rgba(7,6,15,0.34) 70%, rgba(7,6,15,0.86) 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(ellipse 62% 54% at 50% 50%, rgba(7,6,15,0.18) 0%, rgba(7,6,15,0.58) 100%)",
          }}
        />

        {/* ── Stage 1 / Stage 4 TOP HEADING (Slides Left on Scroll) ── */}
        <div
          ref={topTitleRef}
          className="relative z-20 flex flex-col items-center text-center mb-3 sm:mb-4 md:mb-5 pointer-events-none select-none"
        >
          <span className="comic-badge text-[10px] sm:text-xs px-3 py-1 mb-2 bg-[#ffd23f] text-black border border-black shadow-[3px_3px_0px_#e63946] inline-flex items-center gap-1.5 font-black uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5 text-[#e63946] fill-[#e63946]" />
            {badge}
          </span>
          <h2
            className="d text-[clamp(2.6rem,7.5vw,6.4rem)] leading-[0.88] tracking-tight uppercase text-[#fff9cb]"
            style={{
              textShadow: "0 10px 30px rgba(0,0,0,0.95), 3px 3px 0px #000",
            }}
          >
            {topHeading}
          </h2>
        </div>

        {/* ── CENTERED CINEMATIC CANVAS VIDEO FRAME (Highlighted Hero Focal Point) ── */}
        <div
          ref={frameBoxRef}
          style={{
            aspectRatio: `${aspectRatio}`,
            boxShadow:
              "0 30px 90px rgba(0, 0, 0, 0.92), 0 0 0 3px rgba(255, 249, 203, 0.9), 0 0 42px rgba(255, 210, 63, 0.28)",
          }}
          className="relative z-20 w-[86vw] sm:w-[70vw] md:w-[54vw] lg:w-[46vw] max-w-[740px] rounded-2xl overflow-hidden bg-[#0e0b1a] will-change-transform"
        >
          <canvas
            ref={canvasRef}
            className="w-full h-full block brightness-[1.06] contrast-[1.04]"
            aria-label="Aerial drone footage of BVUDET Navi Mumbai campus"
          />

          {/* Highlight Frame Rim & Cream Campus Live Tag */}
          <div className="pointer-events-none absolute inset-0 ring-2 ring-inset ring-black/60 rounded-[inherit]" />
          <div className="pointer-events-none absolute top-2 right-2 sm:top-4 sm:right-4 bg-[#e63946] border border-black sm:border-2 px-2 py-0.5 rounded shadow-[2px_2px_0px_#000] sm:shadow-[3px_3px_0px_#000] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
            <span className="font-mono text-[8px] sm:text-[10px] font-black uppercase tracking-[0.12em] sm:tracking-[0.16em] text-white">
              CAMPUS DRONE FEED
            </span>
          </div>
          <div className="pointer-events-none absolute bottom-2 left-2 sm:bottom-4 sm:left-4 bg-black/80 backdrop-blur-sm border border-[#ffd23f]/50 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md flex items-center gap-1.5 sm:gap-2 shadow-lg">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ffd23f] animate-pulse" />
            <span className="font-mono text-[8px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-[#fff9cb]">
              VISIT LEONIDA • BVUDET NM
            </span>
          </div>

          {/* Initial Fallback Loading Pill before Frame 1 Paints */}
          {!firstFrameReady && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0d0a18] text-[#fff9cb] gap-2">
              <div className="w-7 h-7 rounded-full border-2 border-[#ffd23f] border-t-transparent animate-spin" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-300">
                LOADING CAMPUS ARENA {loadPercent}%
              </span>
            </div>
          )}
        </div>

        {/* ── Stage 1 / Stage 4 BOTTOM HEADING & CTA (Slides Right on Scroll) ── */}
        <div
          ref={bottomTitleRef}
          className="relative z-20 flex flex-col items-center text-center mt-3 sm:mt-4 md:mt-5"
        >
          <h2
            className="d text-[clamp(2.6rem,7.5vw,6.4rem)] leading-[0.88] tracking-tight uppercase text-white select-none pointer-events-none"
            style={{
              textShadow: "0 10px 30px rgba(0,0,0,0.95), 3px 3px 0px #000",
            }}
          >
            <span className="text-[#ff8a3d] drop-shadow-[0_0_24px_rgba(255,61,139,0.55)]">
              {bottomHeading}
            </span>
          </h2>
          <p
            className="font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.24em] text-[#fff9cb] mt-1.5 px-3 py-1 rounded-full bg-black/65 border border-white/15 backdrop-blur-xs select-none pointer-events-none"
          >
            {subtitle}
          </p>

          {onCtaClick && (
            <button
              onClick={onCtaClick}
              className="mt-3 sm:mt-4 rounded-full bg-[#fff9cb] hover:bg-white text-black px-5 sm:px-7 py-2 sm:py-2.5 font-round-bold font-black uppercase text-[11px] sm:text-sm tracking-wider border-2 border-black shadow-[4px_4px_0px_#e63946] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
            >
              {ctaLabel}
            </button>
          )}
        </div>

        {/* Minimal Scrub Progress Bar at Sticky Viewport Floor */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/10 z-30">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-gradient-to-r from-[#ffd23f] via-[#ff3d8b] to-[#6a3df0]"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </section>
  )
}

export default HeroScrub
