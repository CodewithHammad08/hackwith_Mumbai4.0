"use client"

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Check, Crown, Medal, Sparkles, Trophy, X } from "lucide-react"

gsap.registerPlugin(ScrollTrigger)

export interface PrizePortalTier {
  id: "second" | "first" | "third"
  rankLabel: string
  badge: string
  tierTag: string
  title: string
  amount: number
  formattedAmount: string
  perks: string[]
  theme: {
    primary: string
    secondary: string
    glowRgba: string
    edgeRgba: string
    coreHex: string
    textHex: string
  }
}

const PRIZE_TIERS: PrizePortalTier[] = [
  {
    id: "second",
    rankLabel: "SECOND PLACE",
    badge: "2ND PLACE",
    tierTag: "PODIUM SILVER",
    title: "FIRST RUNNER-UP",
    amount: 40000,
    formattedAmount: "₹40,000",
    perks: [
      "₹40,000 Cash Prize (from ₹1,50,000 Total Pool)",
      "First Runner-Up Trophy & Recognition",
      "Certificates, Goodies, AI Credits & .xyz Domains",
      "Industry Mentorship & Jury Evaluation",
      "8 Meals Included Across 36 Hours",
    ],
    theme: {
      primary: "#05d9e8",
      secondary: "#2979ff",
      glowRgba: "rgba(5, 217, 232, 0.55)",
      edgeRgba: "rgba(5, 217, 232, 0.72)",
      coreHex: "#9ef8ff",
      textHex: "#5ceeff",
    },
  },
  {
    id: "first",
    rankLabel: "FIRST PLACE",
    badge: "OVERALL WINNER",
    tierTag: "GRAND PRIZE",
    title: "OVERALL WINNER",
    amount: 60000,
    formattedAmount: "₹60,000",
    perks: [
      "₹60,000 Cash Prize (from ₹1,50,000 Total Pool)",
      "Championship Trophy & National Stage Recognition",
      "Certificates, Goodies, AI Credits & .xyz Domains",
      "Industry Mentorship & Jury Evaluation",
      "8 Meals Included Across 36 Hours",
    ],
    theme: {
      primary: "#ffd23f",
      secondary: "#ff9f1c",
      glowRgba: "rgba(255, 210, 63, 0.65)",
      edgeRgba: "rgba(255, 210, 63, 0.85)",
      coreHex: "#fff7cc",
      textHex: "#ffd23f",
    },
  },
  {
    id: "third",
    rankLabel: "THIRD PLACE",
    badge: "3RD PLACE",
    tierTag: "PODIUM BRONZE",
    title: "SECOND RUNNER-UP",
    amount: 20000,
    formattedAmount: "₹20,000",
    perks: [
      "₹20,000 Cash Prize (from ₹1,50,000 Total Pool)",
      "Second Runner-Up Trophy & Recognition",
      "Certificates, Goodies, AI Credits & .xyz Domains",
      "Industry Mentorship & Jury Evaluation",
      "8 Meals Included Across 36 Hours",
    ],
    theme: {
      primary: "#ff2a6d",
      secondary: "#e63946",
      glowRgba: "rgba(255, 42, 109, 0.55)",
      edgeRgba: "rgba(255, 42, 109, 0.75)",
      coreHex: "#ffb3cc",
      textHex: "#ff6699",
    },
  },
]

const SPECIAL_AWARDS = [
  {
    title: "Best Innovation",
    amount: "₹10,000",
    desc: "Original thinking & India-first problem framing",
    color: "#ffd23f",
  },
  {
    title: "Best Technical Implementation",
    amount: "₹10,000",
    desc: "Engineering quality & Feature Drop execution",
    color: "#05d9e8",
  },
  {
    title: "Best Social Impact",
    amount: "₹10,000",
    desc: "Meaningful, measurable community change",
    color: "#ff3d8b",
  },
]

const formatINR = (val: number) =>
  "₹" + Math.round(val).toLocaleString("en-IN")

const PARTICLES = [
  { left: "18%", delay: "0s", dur: "3.1s", size: 3 },
  { left: "36%", delay: "0.7s", dur: "2.7s", size: 4 },
  { left: "54%", delay: "1.3s", dur: "3.4s", size: 2.5 },
  { left: "72%", delay: "0.4s", dur: "2.9s", size: 3.5 },
  { left: "84%", delay: "1.8s", dur: "3.2s", size: 2.5 },
]

export function GtaPrizePortals() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const portalRefs = useRef<(HTMLDivElement | null)[]>([])
  const beamRefs = useRef<(HTMLDivElement | null)[]>([])
  const glowRefs = useRef<(HTMLDivElement | null)[]>([])
  const infoRefs = useRef<(HTMLDivElement | null)[]>([])
  const spotlightRef = useRef<HTMLDivElement>(null)
  const arenaRef = useRef<HTMLDivElement>(null)

  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [selectedTier, setSelectedTier] = useState<PrizePortalTier | null>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const [counts, setCounts] = useState<Record<string, number>>({
    second: 0,
    first: 0,
    third: 0,
  })
  const [rewardsRevealed, setRewardsRevealed] = useState(false)
  const [spotlightActive, setSpotlightActive] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (prefersReduced) {
      setCounts({ second: 40000, first: 60000, third: 20000 })
      setRewardsRevealed(true)
      setSpotlightActive(true)
      return
    }

    const countProxy = { second: 0, first: 0, third: 0 }
    const mm = gsap.matchMedia()

    mm.add("(min-width: 768px)", () => {
      // Stage 1 initial resting states before Stage 1 entrance
      portalRefs.current.forEach((el) => {
        if (el) gsap.set(el, { scale: 0.78, opacity: 0, y: 40 })
      })
      beamRefs.current.forEach((el) => {
        if (el) gsap.set(el, { scaleY: 0.14, opacity: 0.35, transformOrigin: "50% 100%" })
      })
      glowRefs.current.forEach((el) => {
        if (el) gsap.set(el, { scale: 0.65, opacity: 0.45 })
      })
      infoRefs.current.forEach((el) => {
        if (el) gsap.set(el, { opacity: 0, y: 26 })
      })
      if (spotlightRef.current) {
        gsap.set(spotlightRef.current, { opacity: 0, scaleY: 0.5, transformOrigin: "50% 0%" })
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.65,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress
            setRewardsRevealed(p >= 0.32)
            setSpotlightActive(p >= 0.52)
          },
        },
      })

      // ── STAGE 1 (0.00 -> 0.22): Portal Entrance (Empty glowing cylinders activate) ──
      tl.to(
        portalRefs.current.filter(Boolean),
        {
          scale: 1,
          opacity: 1,
          y: 0,
          stagger: 0.04,
          duration: 0.2,
          ease: "power2.out",
        },
        0.0
      )

      // ── STAGE 2 (0.20 -> 0.54): Bottom-to-top Illumination + Counting-Up Amounts ──
      tl.to(
        beamRefs.current.filter(Boolean),
        {
          scaleY: 1,
          opacity: 1,
          stagger: 0.04,
          duration: 0.28,
          ease: "power2.inOut",
        },
        0.2
      )
      tl.to(
        glowRefs.current.filter(Boolean),
        {
          scale: 1,
          opacity: 1,
          stagger: 0.04,
          duration: 0.28,
          ease: "power2.out",
        },
        0.2
      )
      tl.to(
        infoRefs.current.filter(Boolean),
        {
          opacity: 1,
          y: 0,
          stagger: 0.05,
          duration: 0.24,
          ease: "power2.out",
        },
        0.24
      )
      tl.to(
        countProxy,
        {
          second: 40000,
          first: 60000,
          third: 20000,
          duration: 0.32,
          ease: "power2.out",
          onUpdate: () => {
            setCounts({
              second: Math.round(countProxy.second),
              first: Math.round(countProxy.first),
              third: Math.round(countProxy.third),
            })
          },
        },
        0.22
      )

      // ── STAGE 3 (0.52 -> 0.78): Grand Prize ₹60,000 Golden Overhead Spotlight ──
      if (spotlightRef.current) {
        tl.to(
          spotlightRef.current,
          {
            opacity: 1,
            scaleY: 1,
            duration: 0.22,
            ease: "power2.out",
          },
          0.52
        )
      }
      if (portalRefs.current[1]) {
        tl.to(
          portalRefs.current[1],
          {
            scale: 1.07,
            y: -10,
            duration: 0.22,
            ease: "power2.out",
          },
          0.52
        )
      }

      // ── STAGE 4 (0.78 -> 1.00): Complete Prize Podium Lock ──
      if (portalRefs.current[1]) {
        tl.to(
          portalRefs.current[1],
          {
            scale: 1.03,
            y: -4,
            duration: 0.18,
            ease: "power1.inOut",
          },
          0.8
        )
      }
    }, sectionRef)

    mm.add("(max-width: 767px)", () => {
      portalRefs.current.forEach((el) => {
        if (el) gsap.set(el, { scale: 0.9, opacity: 0, y: 28 })
      })
      beamRefs.current.forEach((el) => {
        if (el) gsap.set(el, { scaleY: 0.2, opacity: 0.5, transformOrigin: "50% 100%" })
      })
      infoRefs.current.forEach((el) => {
        if (el) gsap.set(el, { opacity: 0, y: 18 })
      })

      const mobileTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          once: true,
        },
      })

      mobileTl
        .to(portalRefs.current.filter(Boolean), {
          scale: 1,
          opacity: 1,
          y: 0,
          stagger: 0.14,
          duration: 0.55,
          ease: "power2.out",
        })
        .to(
          beamRefs.current.filter(Boolean),
          {
            scaleY: 1,
            opacity: 1,
            stagger: 0.12,
            duration: 0.55,
            ease: "power2.out",
          },
          0.1
        )
        .to(
          infoRefs.current.filter(Boolean),
          {
            opacity: 1,
            y: 0,
            stagger: 0.12,
            duration: 0.5,
            ease: "power2.out",
          },
          0.2
        )
        .to(
          countProxy,
          {
            second: 40000,
            first: 60000,
            third: 20000,
            duration: 1.1,
            ease: "power2.out",
            onUpdate: () => {
              setCounts({
                second: Math.round(countProxy.second),
                first: Math.round(countProxy.first),
                third: Math.round(countProxy.third),
              })
            },
            onComplete: () => {
              setRewardsRevealed(true)
              setSpotlightActive(true)
            },
          },
          0.25
        )
    }, sectionRef)

    return () => mm.revert()
  }, [])

  const handleArenaMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = arenaRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ rx: Number((-ny * 5).toFixed(2)), ry: Number((nx * 7).toFixed(2)) })
  }

  const handleArenaMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 })
    setHoveredId(null)
  }

  return (
    <section
      id="prizes"
      aria-label="The Prize Pool — ₹1,50,000 GTA Portal Reveal"
      className="relative w-full z-30 bg-[#07060d]"
    >
      {/* Keyframes for ascending light sparks inside cylinder beams */}
      <style>{`
        @keyframes portalFloatParticle {
          0% { transform: translateY(0px) scale(0.7); opacity: 0; }
          20% { opacity: 0.9; }
          80% { opacity: 0.6; }
          100% { transform: translateY(-230px) scale(1.25); opacity: 0; }
        }
        @keyframes portalBeaconBob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
      `}</style>

      {/* Scroll-driven Sticky Viewport Stage */}
      <div ref={sectionRef} className="relative w-full md:h-[260vh]">
      <div
        ref={arenaRef}
        onMouseMove={handleArenaMouseMove}
        onMouseLeave={handleArenaMouseLeave}
        className="md:sticky md:top-0 md:min-h-dvh w-full pt-24 pb-16 md:py-12 px-4 sm:px-6 md:px-12 overflow-hidden flex flex-col justify-center"
        style={{
          background:
            "radial-gradient(ellipse 85% 65% at 50% 58%, #14122a 0%, #090814 52%, #05040a 100%)",
        }}
      >
        {/* Atmospheric Stage Floor Horizon & Mist */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%] opacity-85"
          aria-hidden="true"
          style={{
            background:
              "linear-gradient(180deg, transparent 0%, rgba(12,11,26,0.75) 40%, #05040a 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-[14%] h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto w-full relative z-10">
          {/* ── Heading Block ── */}
          <div className="text-center mb-8 md:mb-10">
            <div className="inline-block mb-2.5">
              <span className="tag !rotate-0 mb-0 text-[10px] sm:text-xs px-4 py-1 uppercase font-bold inline-flex items-center gap-2 bg-[#ffd23f] text-black shadow-[3px_3px_0px_#000]">
                <Trophy className="w-3.5 h-3.5 text-[#e63946]" />
                NATIONAL PRIZE PODIUM • HACK WITH INDIA
              </span>
            </div>

            <h2 className="d text-3xl sm:text-5xl md:text-6xl lg:text-7xl tracking-tight text-yellow drop-shadow-[0_4px_20px_rgba(255,210,63,0.3)] leading-[0.95]">
              <small className="font-inter text-[10px] md:text-xs tracking-[0.34em] text-[#ff3d8b] mb-1.5 block font-bold uppercase">
                CHOOSE YOUR DESTINY • PODIUM / REWARDS
              </small>
              THE PRIZE POOL • ₹1,50,000 <span className="g">PODIUM</span>
            </h2>

            <p className="font-inter text-[#ffb0c4] text-xs sm:text-sm md:text-base font-bold uppercase tracking-[0.16em] mt-2">
              ₹1,50,000 TOTAL CASH PRIZE POOL • 6 CASH AWARDS
            </p>

            <div className="mt-2.5 inline-block bg-[#151226]/90 border border-white/15 px-3.5 sm:px-4 py-2 sm:py-1.5 rounded-2xl sm:rounded-full text-[11px] sm:text-xs font-inter text-neutral-300 backdrop-blur-sm max-w-2xl">
              ★ <strong className="text-yellow">Podium + 3 Special Awards:</strong>{" "}
              ₹60k / ₹40k / ₹20k + 3×₹10k • Certificates, goodies, AI credits &amp; .xyz domains!
            </div>
          </div>

          {/* ── THREE GLOWING CYLINDRICAL PORTALS PODIUM ── */}
          <div
            style={{
              perspective: "1200px",
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: "transform 220ms ease-out",
            }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 md:gap-6 lg:gap-8 items-end pt-4 md:pt-6"
          >
            {PRIZE_TIERS.map((tier, i) => {
              const isFirst = tier.id === "first"
              const isHovered = hoveredId === tier.id
              const isDimmed = hoveredId !== null && hoveredId !== tier.id
              const mobileOrder =
                tier.id === "first"
                  ? "order-1 md:order-2"
                  : tier.id === "second"
                  ? "order-2 md:order-1"
                  : "order-3 md:order-3"

              // Live counting-up prize readout driven by GSAP ScrollTrigger
              const liveAmount = counts[tier.id]

              return (
                <div
                  key={tier.id}
                  ref={(el) => {
                    portalRefs.current[i] = el
                  }}
                  onMouseEnter={() => setHoveredId(tier.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setSelectedTier(tier)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${tier.rankLabel} ${tier.title} ${tier.formattedAmount}. Click for full reward dossier.`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      setSelectedTier(tier)
                    }
                  }}
                  className={`relative flex flex-col items-center cursor-pointer group select-none ${mobileOrder} transition-all duration-300 ${
                    isDimmed ? "md:opacity-65 md:scale-[0.98]" : "opacity-100"
                  }`}
                >
                  {/* Overhead Golden Spotlight Cone on Stage 3 for 1st Place */}
                  {isFirst && (
                    <div
                      ref={spotlightRef}
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[118%] h-[360px] z-0 transition-opacity duration-500"
                      style={{
                        background:
                          "conic-gradient(from 160deg at 50% 0%, transparent 0deg, rgba(255,210,63,0.22) 18deg, rgba(255,249,203,0.12) 26deg, transparent 44deg)",
                        filter: "blur(10px)",
                      }}
                    />
                  )}

                  {/* Floating Rank Label + GTA Chevron Indicator Above Portal */}
                  <div
                    className="relative z-20 flex flex-col items-center mb-3"
                    style={{
                      animation: "portalBeaconBob 2.6s ease-in-out infinite",
                      animationDelay: `${i * 0.35}s`,
                    }}
                  >
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <span
                        className="font-mono text-[10px] font-black uppercase tracking-[0.22em] px-3 py-0.5 rounded-full border backdrop-blur-md"
                        style={{
                          color: tier.theme.textHex,
                          borderColor: tier.theme.edgeRgba,
                          backgroundColor: "rgba(9, 8, 18, 0.85)",
                          boxShadow: isHovered
                            ? `0 0 18px ${tier.theme.glowRgba}`
                            : "none",
                        }}
                      >
                        {tier.rankLabel} • {tier.tierTag}
                      </span>
                    </div>

                    {/* Floating SVG GTA Target Chevron */}
                    <svg
                      width="20"
                      height="13"
                      viewBox="0 0 20 13"
                      fill="none"
                      aria-hidden="true"
                      style={{
                        filter: `drop-shadow(0 0 8px ${tier.theme.primary})`,
                      }}
                    >
                      <path
                        d="M2 2L10 10L18 2"
                        stroke={tier.theme.coreHex}
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  {/* ── GLOWING HOLOGRAPHIC CYLINDRICAL PORTAL SHELL ── */}
                  <div
                    className={`relative w-full max-w-[330px] flex flex-col items-center justify-end ${
                      isFirst
                        ? "min-h-[395px] md:min-h-[430px]"
                        : "min-h-[345px] md:min-h-[365px]"
                    }`}
                  >
                    {/* Top Elliptical Halo Opening */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[88%] h-8 rounded-[50%] transition-all duration-300"
                      style={{
                        border: `1.5px dashed ${
                          isHovered ? tier.theme.coreHex : tier.theme.edgeRgba
                        }`,
                        opacity: isHovered ? 0.85 : 0.4,
                        boxShadow: `0 0 22px ${tier.theme.glowRgba}`,
                      }}
                    />

                    {/* Transparent Glass Cylinder Body + Vertical Light Beam (Illuminates Bottom->Top) */}
                    <div
                      ref={(el) => {
                        beamRefs.current[i] = el
                      }}
                      className="relative w-[88%] h-full rounded-t-lg rounded-b-[50%/22px] px-4 sm:px-5 pt-6 pb-8 flex flex-col justify-between overflow-hidden transition-all duration-300"
                      style={{
                        background: `linear-gradient(180deg, rgba(12,10,24,0.08) 0%, rgba(12,10,24,0.34) 38%, ${tier.theme.glowRgba.replace(
                          /0\.\d+\)/,
                          isHovered ? "0.42)" : "0.26)"
                        )} 100%)`,
                        boxShadow: isHovered
                          ? `inset 2px 0 18px ${tier.theme.glowRgba}, inset -2px 0 18px ${tier.theme.glowRgba}, 0 0 42px ${tier.theme.glowRgba}`
                          : `inset 1px 0 12px ${tier.theme.glowRgba}, inset -1px 0 12px ${tier.theme.glowRgba}, 0 0 24px ${tier.theme.glowRgba.replace(
                              /0\.\d+\)/,
                              "0.22)"
                            )}`,
                        borderLeft: `1.5px solid ${
                          isHovered ? tier.theme.coreHex : tier.theme.edgeRgba
                        }`,
                        borderRight: `1.5px solid ${
                          isHovered ? tier.theme.coreHex : tier.theme.edgeRgba
                        }`,
                      }}
                    >
                      {/* Volumetric Fresnel Inner Cylinder Reflection */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background: `linear-gradient(90deg, ${tier.theme.edgeRgba} 0%, transparent 14%, transparent 86%, ${tier.theme.edgeRgba} 100%)`,
                          opacity: isHovered ? 0.52 : 0.3,
                        }}
                      />

                      {/* Subtle Ascending Particle Motes Inside Beam */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-4 h-[70%] overflow-hidden"
                      >
                        {PARTICLES.map((pt, pIdx) => (
                          <span
                            key={pIdx}
                            className="absolute bottom-0 rounded-full"
                            style={{
                              left: pt.left,
                              width: `${pt.size}px`,
                              height: `${pt.size}px`,
                              backgroundColor: tier.theme.coreHex,
                              boxShadow: `0 0 8px ${tier.theme.primary}`,
                              animation: `portalFloatParticle ${pt.dur} linear infinite`,
                              animationDelay: pt.delay,
                            }}
                          />
                        ))}
                      </div>

                      {/* Holographic Prize Info Inside the Cylinder Beam */}
                      <div
                        ref={(el) => {
                          infoRefs.current[i] = el
                        }}
                        className="relative z-10 flex flex-col items-center text-center"
                      >
                        {/* Rank Icon Medallion */}
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center mb-2 border backdrop-blur-md transition-transform duration-300 group-hover:scale-110"
                          style={{
                            borderColor: tier.theme.edgeRgba,
                            backgroundColor: "rgba(9, 8, 18, 0.72)",
                            boxShadow: `0 0 18px ${tier.theme.glowRgba}`,
                          }}
                        >
                          {isFirst ? (
                            <Crown
                              className="w-5 h-5"
                              style={{ color: tier.theme.coreHex }}
                            />
                          ) : (
                            <Medal
                              className="w-5 h-5"
                              style={{ color: tier.theme.coreHex }}
                            />
                          )}
                        </div>

                        <span
                          className="text-[10px] font-black uppercase tracking-[0.2em]"
                          style={{ color: tier.theme.coreHex }}
                        >
                          {tier.badge}
                        </span>

                        <h3 className="font-round-bold text-xl sm:text-2xl font-black uppercase text-white leading-tight mt-0.5">
                          {tier.title}
                        </h3>

                        {/* Live animated Prize Amount Display */}
                        <div
                          className={`d font-black tracking-tight my-2 ${
                            isFirst
                              ? "text-4xl sm:text-5xl md:text-6xl"
                              : "text-3xl sm:text-4xl md:text-5xl"
                          }`}
                          style={{
                            color: tier.theme.coreHex,
                            textShadow: `0 0 26px ${tier.theme.glowRgba}, 2px 2px 0px #000`,
                          }}
                        >
                          {tier.amount > 0 ? formatINR(liveAmount) : tier.formattedAmount}
                        </div>

                        {/* Staggered Perks List Preserving Every Single Original Line */}
                        <ul className="w-full text-left space-y-1.5 mt-2 pt-2.5 border-t border-white/15">
                          {tier.perks.map((perk, pIdx) => (
                            <li
                              key={perk}
                              className="flex items-start gap-2 text-[11px] sm:text-xs font-semibold text-zinc-100 transition-all duration-500"
                              style={{
                                opacity: rewardsRevealed ? 1 : 0.75,
                                transform: rewardsRevealed
                                  ? "translateY(0px)"
                                  : "translateY(6px)",
                                transitionDelay: `${pIdx * 65}ms`,
                              }}
                            >
                              <Check
                                className="w-3.5 h-3.5 shrink-0 mt-0.5"
                                style={{ color: tier.theme.primary }}
                              />
                              <span className="leading-snug drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                                {perk}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Subtle Interaction Cue Near Portal Floor */}
                      <div className="relative z-10 mt-3 text-center">
                        <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.18em] text-white/65 group-hover:text-white transition-colors">
                          <Sparkles
                            className="w-3 h-3"
                            style={{ color: tier.theme.primary }}
                          />
                          <span>Inspect Portal</span>
                        </span>
                      </div>
                    </div>

                    {/* ── GLOWING CIRCULAR GTA FLOOR RING BASE & REFLECTION ── */}
                    <div
                      ref={(el) => {
                        glowRefs.current[i] = el
                      }}
                      aria-hidden="true"
                      className="pointer-events-none relative -mt-5 w-full flex flex-col items-center"
                    >
                      {/* Bright Neon Circular Ring */}
                      <div
                        className="w-[92%] h-10 rounded-[50%] transition-all duration-300"
                        style={{
                          border: `3px solid ${tier.theme.coreHex}`,
                          background: `radial-gradient(ellipse at center, ${tier.theme.coreHex} 0%, ${tier.theme.glowRgba} 45%, transparent 80%)`,
                          boxShadow: `0 0 ${isHovered || (isFirst && spotlightActive) ? "36px" : "22px"} ${tier.theme.primary}, inset 0 0 18px ${tier.theme.coreHex}`,
                        }}
                      />
                      {/* Ground Floor Pool Reflection */}
                      <div
                        className="-mt-4 w-[112%] h-12 rounded-[50%] blur-md transition-opacity duration-300"
                        style={{
                          background: `radial-gradient(ellipse at center, ${tier.theme.glowRgba} 0%, transparent 72%)`,
                          opacity: isHovered ? 0.95 : 0.7,
                        }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
      </div>

      {/* ── 3 SPECIAL CATEGORY AWARDS (₹10,000 EACH = ₹30,000) ── */}
      <div className="relative z-10 py-12 sm:py-16 px-4 sm:px-6 md:px-12 bg-[#07060d] border-t border-white/10">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-5">
            <span className="font-mono text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] text-[#ffd23f] block mb-1">
              + 3 SPECIAL CATEGORY AWARDS (₹30,000)
            </span>
            <h3 className="d text-2xl sm:text-4xl text-white tracking-tight">
              EXCELLENCE <span className="g">AWARDS</span>
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
            {SPECIAL_AWARDS.map((award) => (
              <div
                key={award.title}
                className="rounded-2xl bg-[#120f24]/95 border-2 border-black p-5 text-center shadow-[6px_6px_0px_#000] hover:-translate-y-1 transition-transform"
                style={{ borderTop: `4px solid ${award.color}` }}
              >
                <div
                  className="d text-3xl sm:text-4xl leading-none mb-1.5"
                  style={{ color: award.color }}
                >
                  {award.amount}
                </div>
                <div className="font-round-bold text-sm sm:text-base font-black uppercase text-white">
                  {award.title}
                </div>
                <p className="font-inter text-xs text-zinc-300 mt-1.5 leading-snug">
                  {award.desc}
                </p>
              </div>
            ))}
          </div>
          <p className="text-center font-inter text-xs text-zinc-400 mt-5">
            All 6 cash awards total <strong className="text-[#ffd23f]">₹1,50,000</strong> • Participant benefits include certificates, goodies, AI credits &amp; <strong className="text-white">.xyz domains</strong>.
          </p>
        </div>
      </div>

      {/* Interactive GTA Portal Details Modal when Clicking Any Cylinder */}
      {selectedTier && (
        <div
          className="fixed inset-0 z-[210] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setSelectedTier(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-md w-full max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl bg-[#0e0c1a] text-white p-5 sm:p-6 md:p-7 border-2 shadow-2xl"
            style={{
              borderColor: selectedTier.theme.primary,
              boxShadow: `0 24px 70px rgba(0,0,0,0.9), 0 0 42px ${selectedTier.theme.glowRgba}`,
            }}
          >
            <button
              type="button"
              onClick={() => setSelectedTier(null)}
              aria-label="Close portal details"
              className="sticky top-0 ml-auto float-right w-11 h-11 flex items-center justify-center rounded-md text-zinc-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <span
              className="inline-block font-mono text-[10px] font-black uppercase tracking-[0.22em] px-3 py-1 rounded-full border mb-3"
              style={{
                color: selectedTier.theme.coreHex,
                borderColor: selectedTier.theme.edgeRgba,
                backgroundColor: "rgba(255,255,255,0.05)",
              }}
            >
              {selectedTier.rankLabel} • {selectedTier.tierTag}
            </span>

            <h3 className="font-round-bold text-3xl font-black uppercase text-white">
              {selectedTier.title}
            </h3>
            <div
              className="d text-5xl font-black my-2"
              style={{
                color: selectedTier.theme.coreHex,
                textShadow: `0 0 24px ${selectedTier.theme.glowRgba}`,
              }}
            >
              {selectedTier.formattedAmount}
            </div>

            <p className="text-xs font-sans text-zinc-300 mb-4">
              Part of the ₹1,50,000 total cash prize pool across 6 awards (Overall Winner ₹60,000, First Runner-Up ₹40,000, Second Runner-Up ₹20,000, plus ₹10,000 each for Best Innovation, Best Technical Implementation, and Best Social Impact).
            </p>

            <ul className="space-y-2.5 border-t border-white/15 pt-4">
              {selectedTier.perks.map((perk) => (
                <li
                  key={perk}
                  className="flex items-start gap-2.5 text-sm font-semibold text-zinc-100"
                >
                  <Check
                    className="w-4 h-4 shrink-0 mt-0.5"
                    style={{ color: selectedTier.theme.primary }}
                  />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  )
}

export default GtaPrizePortals
