"use client"

import { useEffect, useRef, useState } from "react"

// ─────────────────────────────────────────────────────────────
// THE CITY OPENS — smooth scroll-scrubbed video hero
// Captures wheel/touch while at the top to scrub video frames
// cleanly using throttled seeks + hardware-composited transforms.
// When unlockOnComplete + nextSectionId are provided, reaching the
// end of the video cleanly releases the lock and glides directly
// into the next section without double-scrolling or parallax lag.
// ─────────────────────────────────────────────────────────────

export interface MetroHeroProps {
  videoSrc?: string
  posterSrc?: string
  title?: string
  scrollHint?: string
  tagline?: string
  signature?: { name: string; url: string } | false
  /** Total input distance (px) needed to scrub the full video. */
  scrubDistance?: number
  /** When true, releases the scroll lock once the video reaches the end so sections below can scroll cleanly. */
  unlockOnComplete?: boolean
  /** Optional target element ID to smoothly scroll directly into upon completing or skipping the intro. */
  nextSectionId?: string
  /** Optional interactive slot (e.g., Skip button) rendered above the hero overlay. */
  actionSlot?: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

const DEFAULT_VIDEO = "https://cdn.21st.dev/assets/mirror/21/21a77eac28eacbb7e142016eefeaa0b4a766619e51113629a3bc6df6af066c0f.mp4"
const DEFAULT_SIGNATURE = { name: "guglielmogiannattasio.exe", url: "https://www.guglielmogiannattasio.it" }
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"

const COL_BG = "#05070d"
const COL_TEXT = "#f2f4f8"

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v))
}

export default function MetroHero({
  videoSrc = DEFAULT_VIDEO,
  posterSrc,
  title = "THE CITY OPENS",
  scrollHint = "SCROLL",
  tagline = "Every door in the city is already open.",
  signature = DEFAULT_SIGNATURE,
  scrubDistance = 1400,
  unlockOnComplete = false,
  nextSectionId,
  actionSlot,
  className,
  style,
}: MetroHeroProps) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLDivElement>(null)
  const taglineRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [isUnlocked, setIsUnlocked] = useState(false)
  const forceUnlockRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    const video = videoRef.current
    const section = sectionRef.current
    if (!video || !section) return

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

    let duration = 0
    let rafId: number | null = null
    let targetProgress = 0
    let currentProgress = 0
    let hasStartedScrolling = false
    let isSeeking = false
    let pendingTime: number | null = null
    let watchdogTimer: ReturnType<typeof setTimeout> | null = null
    let locked = false
    let lockedScrollY = 0
    let touchStartY = 0
    let transitioningUntil = 0

    const minSeekDelta = 0.016

    const onLoadedData = () => {
      duration = video.duration || duration || 0
      if (video.readyState >= 2) {
        setReady(true)
      }
      if (reduceMotion && duration > 0) {
        video.currentTime = duration * 0.92
      }
    }

    if (video.readyState >= 2) {
      onLoadedData()
    } else {
      video.addEventListener("loadedmetadata", onLoadedData)
      video.addEventListener("loadeddata", onLoadedData)
      video.addEventListener("canplay", onLoadedData)
    }

    // Kickstart metadata/frame buffering on mobile Safari
    const kickstartLoad = () => {
      const p = video.play()
      if (p && typeof p.then === "function") {
        p.then(() => video.pause()).catch(() => {})
      } else {
        video.pause()
      }
    }
    kickstartLoad()

    const clearWatchdog = () => {
      if (watchdogTimer) {
        clearTimeout(watchdogTimer)
        watchdogTimer = null
      }
    }

    const seekTo = (t: number) => {
      if (!duration || isNaN(duration)) return
      const safeTime = clamp(t, 0.001, Math.max(0.01, duration - 0.04))

      if (Math.abs(video.currentTime - safeTime) < minSeekDelta) {
        return
      }

      if (isSeeking || video.seeking) {
        pendingTime = safeTime
        return
      }

      isSeeking = true
      clearWatchdog()
      watchdogTimer = setTimeout(() => {
        isSeeking = false
        if (pendingTime !== null) {
          const nextT = pendingTime
          pendingTime = null
          seekTo(nextT)
        }
      }, 220)

      try {
        video.currentTime = safeTime
      } catch {
        isSeeking = false
        clearWatchdog()
      }
    }

    const onSeeked = () => {
      isSeeking = false
      clearWatchdog()
      if (pendingTime !== null) {
        const t = pendingTime
        pendingTime = null
        seekTo(t)
      }
    }
    video.addEventListener("seeked", onSeeked)

    function engageLock() {
      if (locked || typeof document === "undefined") return
      locked = true
      setIsUnlocked(false)
      lockedScrollY = window.scrollY
      const b = document.body.style
      b.position = "fixed"
      b.top = `-${lockedScrollY}px`
      b.left = "0"
      b.right = "0"
      b.width = "100%"
      b.height = "100%"
      b.overscrollBehavior = "none"
    }

    function releaseLock(restoreScroll = true, scrollToNext = false) {
      if (!locked && !scrollToNext) return
      if (locked && typeof document !== "undefined") {
        locked = false
        setIsUnlocked(true)
        const y = lockedScrollY
        const b = document.body.style
        b.position = ""
        b.top = ""
        b.left = ""
        b.right = ""
        b.width = ""
        b.height = ""
        b.overscrollBehavior = ""
        if (restoreScroll) {
          window.scrollTo(0, y)
        }
      }

      if (scrollToNext && nextSectionId && typeof document !== "undefined") {
        transitioningUntil = performance.now() + 750
        const nextEl = document.getElementById(nextSectionId)
        if (nextEl) {
          requestAnimationFrame(() => {
            nextEl.scrollIntoView({ behavior: "smooth", block: "start" })
          })
        }
      }
    }

    const updateVisuals = (p: number) => {
      if (duration > 0) {
        seekTo(p * duration)
      }

      if (titleRef.current) {
        const t = 1 - clamp(p / 0.35, 0, 1)
        titleRef.current.style.opacity = String(t)
        titleRef.current.style.transform = `translate3d(0, ${(1 - t) * -20}px, 0)`
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = hasStartedScrolling ? "0" : "1"
      }
      if (taglineRef.current) {
        const t = clamp((p - 0.68) / 0.28, 0, 1)
        taglineRef.current.style.opacity = String(t)
        taglineRef.current.style.transform = `translate3d(0, ${(1 - t) * 16}px, 0)`
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p})`
      }
    }

    const frame = () => {
      rafId = null
      const diff = targetProgress - currentProgress
      if (Math.abs(diff) > 0.0008) {
        currentProgress += diff * 0.24
        updateVisuals(currentProgress)
        rafId = requestAnimationFrame(frame)
      } else {
        currentProgress = targetProgress
        updateVisuals(currentProgress)
      }
    }

    const ensureLoop = () => {
      if (!reduceMotion && rafId === null) {
        rafId = requestAnimationFrame(frame)
      }
    }

    forceUnlockRef.current = () => {
      targetProgress = 1
      currentProgress = 1
      hasStartedScrolling = true
      updateVisuals(1)
      releaseLock(true, Boolean(nextSectionId))
    }

    if (!reduceMotion && (!unlockOnComplete || window.scrollY <= 4)) {
      engageLock()
    } else if (unlockOnComplete) {
      setIsUnlocked(true)
    }

    function addDelta(deltaY: number) {
      const next = clamp(targetProgress + deltaY / scrubDistance, 0, 1)
      targetProgress = next
      if (targetProgress > 0.001) hasStartedScrolling = true
      ensureLoop()
    }

    const handleScrubInput = (deltaY: number, preventDefault: () => void) => {
      if (performance.now() < transitioningUntil) {
        return
      }

      if (unlockOnComplete && !locked) {
        if (window.scrollY <= 2 && deltaY < 0) {
          engageLock()
          addDelta(deltaY)
          preventDefault()
        }
        return
      }

      if (unlockOnComplete && targetProgress >= 0.99 && deltaY > 0) {
        releaseLock(true, Boolean(nextSectionId))
        return
      }

      addDelta(deltaY)
      preventDefault()
    }

    const onWheel = (e: WheelEvent) => {
      let delta = e.deltaY
      if (e.deltaMode === 1) delta *= 32
      else if (e.deltaMode === 2) delta *= window.innerHeight
      handleScrubInput(delta, () => e.preventDefault())
    }

    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0
    }

    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY ?? touchStartY
      const deltaY = touchStartY - y
      touchStartY = y
      handleScrubInput(deltaY, () => e.preventDefault())
    }

    const onExternalUnlock = () => {
      targetProgress = 1
      currentProgress = 1
      hasStartedScrolling = true
      updateVisuals(1)
      releaseLock(true, false)
    }

    window.addEventListener("metro-hero-unlock", onExternalUnlock)
    window.addEventListener("wheel", onWheel, { passive: false })
    window.addEventListener("touchstart", onTouchStart, { passive: true })
    window.addEventListener("touchmove", onTouchMove, { passive: false })
    section.addEventListener("touchstart", onTouchStart, { passive: true, capture: true })
    section.addEventListener("touchmove", onTouchMove, { passive: false, capture: true })

    return () => {
      video.removeEventListener("loadedmetadata", onLoadedData)
      video.removeEventListener("loadeddata", onLoadedData)
      video.removeEventListener("canplay", onLoadedData)
      video.removeEventListener("seeked", onSeeked)
      window.removeEventListener("metro-hero-unlock", onExternalUnlock)
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("touchstart", onTouchStart)
      window.removeEventListener("touchmove", onTouchMove)
      section.removeEventListener("touchstart", onTouchStart, true)
      section.removeEventListener("touchmove", onTouchMove, true)
      clearWatchdog()
      if (rafId !== null) cancelAnimationFrame(rafId)
      forceUnlockRef.current = null
      releaseLock(false, false)
    }
  }, [scrubDistance, unlockOnComplete, nextSectionId])

  return (
    <div
      ref={sectionRef}
      data-unlocked={isUnlocked ? "true" : "false"}
      className={className}
      style={{
        position: "relative",
        height: "100dvh",
        width: "100%",
        overflow: "hidden",
        background: COL_BG,
        touchAction: unlockOnComplete && isUnlocked ? "pan-y" : "none",
        ...style,
      }}
    >
      <video
        ref={videoRef}
        src={videoSrc}
        poster={posterSrc}
        muted
        playsInline
        preload="auto"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: ready || Boolean(posterSrc) ? 1 : 0,
          transform: "translate3d(0, 0, 0)",
          willChange: "transform",
          transition: "opacity 0.35s ease",
          touchAction: "none",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(5,7,13,0.35), rgba(5,7,13,0) 30%, rgba(5,7,13,0.15) 70%, rgba(5,7,13,0.55))",
          pointerEvents: "none",
        }}
      />

      <div
        ref={titleRef}
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 6%",
          textAlign: "center",
          pointerEvents: "none",
          willChange: "transform, opacity",
        }}
      >
        <span
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: "clamp(30px, 7vw, 96px)",
            lineHeight: 1,
            letterSpacing: "-0.02em",
            color: COL_TEXT,
            textShadow: "0 4px 30px rgba(0,0,0,0.55)",
            display: "inline-block",
          }}
        >
          {title}
        </span>
      </div>

      {tagline && (
        <div
          ref={taglineRef}
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 8%",
            textAlign: "center",
            opacity: 0,
            pointerEvents: "none",
            willChange: "transform, opacity",
          }}
        >
          <span
            style={{
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: "clamp(20px, 3.4vw, 40px)",
              lineHeight: 1.2,
              letterSpacing: "-0.01em",
              color: COL_TEXT,
              textShadow: "0 4px 24px rgba(0,0,0,0.55)",
            }}
          >
            {tagline}
          </span>
        </div>
      )}

      {actionSlot && (
        <div
          onClick={() => {
            if (unlockOnComplete) {
              forceUnlockRef.current?.()
            }
          }}
        >
          {actionSlot}
        </div>
      )}

      <div
        ref={hintRef}
        style={{
          position: "absolute",
          left: "50%",
          bottom: "clamp(20px, 6vh, 48px)",
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          color: "rgba(240,244,248,0.75)",
          fontFamily: SANS,
          fontSize: "clamp(10px, 1.4vw, 12px)",
          fontWeight: 600,
          letterSpacing: "0.3em",
          transition: "opacity 0.3s ease",
          pointerEvents: "none",
        }}
      >
        <span>{scrollHint}</span>
        <svg width="14" height="18" viewBox="0 0 14 18" style={{ animation: "metro-hero-bounce 1.6s ease-in-out infinite" }}>
          <style>{`
            @keyframes metro-hero-bounce {
              0%, 100% { transform: translateY(0); opacity: 0.5; }
              50% { transform: translateY(5px); opacity: 1; }
            }
          `}</style>
          <path d="M7 1 L7 17 M2 12 L7 17 L12 12" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {/* Thin progress line — fills as the video advances. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 2,
          background: "rgba(255,255,255,0.12)",
        }}
      >
        <div
          ref={progressBarRef}
          style={{
            height: "100%",
            width: "100%",
            background: "linear-gradient(90deg, rgba(255,255,255,0.5), rgba(255,255,255,0.95))",
            transform: "scaleX(0)",
            transformOrigin: "left center",
          }}
        />
      </div>

      {signature && (
        <span
          style={{
            position: "absolute",
            right: "clamp(12px, 2.5vw, 24px)",
            bottom: "clamp(10px, 2vw, 18px)",
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: "clamp(11px, 1.4vw, 13px)",
            letterSpacing: "0.01em",
            color: "rgba(220,224,232,0.6)",
            zIndex: 2,
          }}
        >
          by{" "}
          <a
            href={signature.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: "rgba(220,224,232,0.6)",
              textDecoration: "none",
              transition: "color 0.2s ease",
            }}
            onMouseEnter={(e: React.MouseEvent<HTMLAnchorElement>) => {
              e.currentTarget.style.color = COL_TEXT
            }}
            onMouseLeave={(e: React.MouseEvent<HTMLAnchorElement>) => {
              e.currentTarget.style.color = "rgba(220,224,232,0.6)"
            }}
          >
            {signature.name}
          </a>
        </span>
      )}
    </div>
  )
}
