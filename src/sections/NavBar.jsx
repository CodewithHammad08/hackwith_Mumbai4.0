import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, Lock, Unlock, X, Menu } from "lucide-react";
import AudioToggle from "../components/AudioToggle";
import { HACKATHON_DETAILS } from "../constants/hackathonData";

const NavBar = ({ onOpenRegister }) => {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isHeroDone, setIsHeroDone] = useState(false);
  const timeoutRef = useRef(null);
  const wasMobileOpenRef = useRef(false);

  // Reveal desktop floating navbar only after the Hero scroll finishes and the HWI chapter logo arrives
  useEffect(() => {
    if (typeof window === "undefined") return;
    const checkScroll = () => {
      const threshold = Math.round(window.innerHeight * 1.35);
      const done = window.scrollY >= threshold;
      setIsHeroDone(done);
      if (!done) setIsNavOpen(false);
    };
    checkScroll();
    window.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, []);

  // Lock background Lenis/document scroll & support Escape when mobile drawer is open
  useEffect(() => {
    if (typeof window === "undefined") return;
    const lenis = window.lenis;

    if (mobileMenuOpen) {
      wasMobileOpenRef.current = true;
      lenis?.stop?.();
      document.body.style.overflow = "hidden";
    } else if (wasMobileOpenRef.current) {
      wasMobileOpenRef.current = false;
      document.body.style.overflow = "";
      lenis?.start?.();
    }

    const onKeyDown = (e) => {
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (wasMobileOpenRef.current) {
        document.body.style.overflow = "";
        lenis?.start?.();
      }
    };
  }, [mobileMenuOpen]);

  const handleMouseEnter = () => {
    if (typeof window !== "undefined" && window.innerWidth < 768) return;
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsNavOpen(true);
  };

  const handleMouseLeave = () => {
    if (isPinned) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setIsNavOpen(false);
    }, 500);
  };

  const handleTogglePin = (e) => {
    e.stopPropagation();
    setIsPinned((prev) => !prev);
    setIsNavOpen(true);
  };

  // Smooth scroll using Lenis (ensure Lenis & body overflow are unlocked before scrolling)
  const handleLinkClick = (e, href) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!isPinned) setIsNavOpen(false);
    setMobileMenuOpen(false);

    if (typeof document !== "undefined") {
      document.body.style.overflow = "";
    }
    if (typeof window !== "undefined") {
      window.lenis?.start?.();
    }

    if (href && href.startsWith("#")) {
      const scrollToTarget = () => {
        const targetEl = document.querySelector(href);
        if (!targetEl) return;

        if (typeof window !== "undefined" && window.lenis) {
          window.lenis.start?.();
          window.lenis.scrollTo(targetEl, {
            offset: -85,
            duration: 1.35,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          });
        } else {
          targetEl.scrollIntoView({ behavior: "smooth" });
        }
      };

      if (typeof window !== "undefined" && window.requestAnimationFrame) {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(scrollToTarget);
        });
      } else {
        scrollToTarget();
      }
    }
  };

  const handleLogoClick = () => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setMobileMenuOpen((prev) => !prev);
    } else {
      setIsNavOpen((prev) => !prev);
    }
  };

  // Left links: ordered from outer to inner (delays reveal from center outward)
  const leftLinks = [
    { label: "ABOUT", href: "#about", delay: "0.38s" },
    { label: "DOMAINS", href: "#domains", delay: "0.26s" },
    { label: "TIMELINE", href: "#timeline", delay: "0.14s" },
  ];

  // Right links: ordered from inner to outer (delays reveal from center outward)
  const rightLinks = [
    { label: "PRIZES", href: "#prizes", delay: "0.14s" },
    { label: "RULEBOOK", href: "#rulebook", delay: "0.20s" },
    { label: "EDITIONS", href: "#past-events", delay: "0.26s" },
    { label: "FAQ", href: "#rules", delay: "0.32s" },
  ];

  return (
    <div id="site-navbar">
      {/* ─────────────────────────────────────────────────────────────
          MOBILE TOP FLOATING BAR (SMOOTH & ULTRA COMPACT FOR PHONES)
      ───────────────────────────────────────────────────────────── */}
      <div className="flex md:hidden fixed top-3 left-2.5 right-2.5 z-[110] items-center justify-between gap-1.5 bg-[rgba(10,8,22,0.9)] backdrop-blur-md border border-white/20 rounded-full px-2.5 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.8),0_0_20px_rgba(230,26,86,0.4)]">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="flex items-center gap-2 cursor-pointer min-w-0 touch-manipulation text-left"
        >
          <div className="w-8 h-8 rounded-full overflow-hidden shadow-[0_0_12px_rgba(230,26,86,0.65)] flex items-center justify-center shrink-0">
            <img
              src="/images/hackwithindia-bvudet-logo.png"
              alt="Hack With India BVUDET Navi Mumbai Chapter Official Logo"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <span className="text-[11px] xs:text-[12px] font-anton text-white uppercase tracking-wider flex items-center gap-1 whitespace-nowrap truncate">
            <b className="d g text-sm font-normal">HWI</b> · HWM 4.0
          </span>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onOpenRegister?.("team")}
            className="bg-[#e61a56] active:bg-[#d4154d] text-white text-[10px] font-round-bold font-black uppercase px-2.5 xs:px-3 min-h-[36px] py-1.5 rounded-full flex items-center gap-1 shadow-[0_0_10px_rgba(230,26,86,0.6)] cursor-pointer touch-manipulation"
          >
            <span>UNSTOP</span>
            <ArrowUpRight className="w-3 h-3 stroke-[3]" />
          </button>

          <AudioToggle />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            className="min-w-[38px] min-h-[38px] p-2 rounded-full bg-white/10 active:bg-white/25 text-white border border-white/15 flex items-center justify-center cursor-pointer touch-manipulation"
            aria-label={mobileMenuOpen ? "Close mobile menu" : "Open mobile menu"}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          CINEMATIC SLOW-MOTION FLOATING GLASS DOCK (DESKTOP / TABLET)
          - Opens slowly (~0.92s) with custom easeOutQuint physics.
          - Items blossom sequentially from center outward!
          - Logo is locked in center circle (never leaves).
          - Lenis-powered buttery smooth navigation.
      ───────────────────────────────────────────────────────────── */}
      <header
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          transition: isNavOpen
            ? "width 0.92s cubic-bezier(0.22, 1, 0.36, 1), border-radius 0.92s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.6s ease, box-shadow 0.8s ease, opacity 0.45s ease, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)"
            : "width 0.65s cubic-bezier(0.25, 1, 0.5, 1), border-radius 0.65s cubic-bezier(0.25, 1, 0.5, 1), background-color 0.4s ease, box-shadow 0.5s ease, opacity 0.45s ease, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
          willChange: "width, transform, opacity",
        }}
        aria-hidden={!isHeroDone}
        className={`hidden md:flex fixed left-1/2 -translate-x-1/2 z-[100] select-none overflow-hidden ${
          isHeroDone
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-4 pointer-events-none"
        } ${
          isNavOpen
            ? "top-5 md:top-6 w-[95vw] lg:w-[92vw] max-w-6xl rounded-2xl md:rounded-full bg-[rgba(10,8,22,0.82)] backdrop-blur-2xl backdrop-saturate-150 border border-white/20 shadow-[inset_0_1px_2px_rgba(255,255,255,0.22),0_24px_60px_rgba(0,0,0,0.9),0_0_35px_rgba(230,26,86,0.35)] py-2 px-3 md:px-6 items-center justify-between"
            : "top-5 md:top-6 w-12 h-12 md:w-14 md:h-14 rounded-full bg-[rgba(10,8,22,0.75)] backdrop-blur-xl border border-white/20 shadow-[inset_0_1px_2px_rgba(255,255,255,0.3),0_10px_25px_rgba(0,0,0,0.6),0_0_22px_rgba(230,26,86,0.5)] hover:shadow-[inset_0_1px_2px_rgba(255,255,255,0.4),0_14px_35px_rgba(0,0,0,0.75),0_0_32px_rgba(230,26,86,0.9)] hover:scale-105 items-center justify-center cursor-pointer"
        }`}
      >
        {/* ── TOP SPECULAR GLASS LIGHT BEAM (Expands slowly with dock) ── */}
        <div
          style={{
            transition: isNavOpen
              ? "all 1.1s cubic-bezier(0.22, 1, 0.36, 1) 0.1s"
              : "all 0.35s ease 0s",
          }}
          className={`absolute top-0 left-1/2 -translate-x-1/2 h-[1px] rounded-full bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none ${
            isNavOpen ? "w-2/3 opacity-100" : "w-0 opacity-0"
          }`}
        />

        {/* ── BOTTOM NEON LIGHT BEAM (Glows and expands slowly with dock) ── */}
        <div
          style={{
            transition: isNavOpen
              ? "all 1s cubic-bezier(0.22, 1, 0.36, 1) 0.18s"
              : "all 0.35s ease 0s",
          }}
          className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#e61a56] to-transparent pointer-events-none ${
            isNavOpen ? "w-3/4 opacity-100 shadow-[0_0_14px_#e61a56]" : "w-0 opacity-0"
          }`}
        />

        {/* ── LEFT WING (Staggers from center outward to the LEFT) ── */}
        <div
          role="navigation"
          aria-label="Navigation Links Left"
          style={{
            transition: isNavOpen
              ? "max-width 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.05s, opacity 0.5s ease"
              : "max-width 0.45s ease 0s, opacity 0.25s ease",
          }}
          className={`hidden md:flex flex-1 items-center justify-end gap-2.5 lg:gap-5 text-center ${
            isNavOpen
              ? "opacity-100 max-w-md pointer-events-auto pr-3 lg:pr-5 border-r border-white/10"
              : "opacity-0 max-w-0 pointer-events-none overflow-hidden p-0 border-none"
          }`}
        >
          {leftLinks.map((l) => (
            <a
              key={l.label}
              href={l.href}
              onClick={(e) => handleLinkClick(e, l.href)}
              style={{
                transition: isNavOpen
                  ? `all 0.55s cubic-bezier(0.22, 1, 0.36, 1) ${l.delay}`
                  : "all 0.2s ease 0s",
              }}
              className={`text-xs lg:text-[12px] font-inter font-bold uppercase tracking-[0.14em] px-3 lg:px-4 py-1.5 rounded-full hover:bg-white/[0.12] hover:text-[#ff3d8b] hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.25)] transition-colors whitespace-nowrap text-center cursor-pointer ${
                isNavOpen
                  ? "opacity-100 translate-x-0 scale-100 text-white/85"
                  : "opacity-0 -translate-x-4 scale-95 text-transparent"
              }`}
            >
              {l.label}
            </a>
          ))}
        </div>

        {/* ── CENTER LOGO EMBLEM (ALWAYS LOCKED IN CENTER CIRCLE!) ── */}
        <div
          onClick={handleLogoClick}
          className="relative flex items-center justify-center cursor-pointer group shrink-0 select-none px-1.5 z-10"
          title="Hack With India • BVUDET Navi Mumbai"
        >
          {/* Circular Frame for Logo (Cleanly bounded, never overflows) */}
          <div
            style={{
              transition: "all 0.4s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className={`rounded-full overflow-hidden flex items-center justify-center relative bg-[#18171b] shadow-[0_0_16px_rgba(230,26,86,0.55)] group-hover:shadow-[0_0_24px_rgba(230,26,86,0.85)] ${
              isNavOpen
                ? "w-10 h-10 md:w-11 md:h-11 shadow-[0_0_20px_rgba(230,26,86,0.7)]"
                : "w-10 h-10 md:w-12 md:h-12 hover:scale-105"
            }`}
          >
            {/* Logo Image cleanly fitted inside circle without leaving bounds */}
            <img
              src="/images/hackwithindia-bvudet-logo.png"
              alt="Hack With India - BVUDET Navi Mumbai"
              className="w-full h-full object-cover rounded-full transition-transform duration-500 group-hover:scale-105"
            />

            {/* Glowing Beacon Indicator when collapsed */}
            {!isNavOpen && (
              <span className="absolute top-0 right-0 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#e61a56] opacity-80" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-[#e61a56] border border-white" />
              </span>
            )}
          </div>
        </div>

        {/* ── RIGHT WING (Staggers from center outward to the RIGHT) ── */}
        <div
          style={{
            transition: isNavOpen
              ? "max-width 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.05s, opacity 0.5s ease"
              : "max-width 0.45s ease 0s, opacity 0.25s ease",
          }}
          className={`hidden md:flex flex-1 items-center justify-start gap-2 lg:gap-3 text-center ${
            isNavOpen
              ? "opacity-100 max-w-lg pointer-events-auto pl-3 lg:pl-5 border-l border-white/10"
              : "opacity-0 max-w-0 pointer-events-none overflow-hidden p-0 border-none"
          }`}
        >
          {rightLinks.map((l) => (
            <a
              key={l.label}
              href={l.href}
              onClick={(e) => handleLinkClick(e, l.href)}
              style={{
                transition: isNavOpen
                  ? `all 0.55s cubic-bezier(0.22, 1, 0.36, 1) ${l.delay}`
                  : "all 0.2s ease 0s",
              }}
              className={`text-xs lg:text-[12px] font-inter font-bold uppercase tracking-[0.14em] px-3 lg:px-4 py-1.5 rounded-full hover:bg-white/[0.12] hover:text-[#ff3d8b] hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.25)] transition-colors whitespace-nowrap text-center cursor-pointer ${
                isNavOpen
                  ? "opacity-100 translate-x-0 scale-100 text-white/85"
                  : "opacity-0 translate-x-4 scale-95 text-transparent"
              }`}
            >
              {l.label}
            </a>
          ))}

          {/* Ambient Synth Drone Toggle (delay: 0.36s) */}
          <div
            style={{
              transition: isNavOpen
                ? "all 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.36s"
                : "all 0.2s ease 0s",
            }}
            className={isNavOpen ? "opacity-100 translate-x-0 scale-100" : "opacity-0 translate-x-4 scale-95"}
          >
            <AudioToggle />
          </div>

          {/* Registration Coming Soon Button with Glass Highlight (delay: 0.46s) */}
          <div
            style={{
              transition: isNavOpen
                ? "all 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.46s"
                : "all 0.2s ease 0s",
            }}
            className={isNavOpen ? "opacity-100 translate-x-0 scale-100 ml-1" : "opacity-0 translate-x-6 scale-95 ml-0"}
          >
            <button
              type="button"
              onClick={() => {
                if (!isPinned) setIsNavOpen(false);
                onOpenRegister?.("team");
              }}
              className="bg-[#e61a56] hover:bg-[#d4154d] text-white px-3.5 py-1.5 md:px-4 md:py-2 rounded-full font-round-bold font-black text-xs md:text-sm uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-transform hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(230,26,86,0.6)] border border-white/20 whitespace-nowrap"
            >
              <span className="w-2 h-2 rounded-full bg-[#fff9cb] animate-ping" />
              <span>REGISTER ON UNSTOP</span>
              <ArrowUpRight className="w-3.5 h-3.5 stroke-[3]" />
            </button>
          </div>

          {/* Pin/Lock Button (delay: 0.54s) */}
          <div
            style={{
              transition: isNavOpen
                ? "all 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.54s"
                : "all 0.2s ease 0s",
            }}
            className={isNavOpen ? "opacity-100 translate-x-0 scale-100" : "opacity-0 translate-x-4 scale-95"}
          >
            <button
              type="button"
              onClick={handleTogglePin}
              title={isPinned ? "Navbar Pinned Open (Click to Unpin)" : "Pin Navbar Open"}
              className={`p-1.5 md:p-2 rounded-full border text-xs transition-colors cursor-pointer ${
                isPinned
                  ? "bg-[#fff9cb] text-black border-white font-black"
                  : "bg-white/[0.08] text-gray-300 hover:text-white border-white/15 hover:bg-white/[0.15]"
              }`}
            >
              {isPinned ? <Lock className="w-3.5 h-3.5 text-black" /> : <Unlock className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Close Navbar Button (delay: 0.58s) */}
          <div
            style={{
              transition: isNavOpen
                ? "all 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.58s"
                : "all 0.2s ease 0s",
            }}
            className={isNavOpen ? "opacity-100 translate-x-0 scale-100" : "opacity-0 translate-x-4 scale-95"}
          >
            <button
              type="button"
              onClick={() => {
                setIsPinned(false);
                setIsNavOpen(false);
              }}
              className="p-1.5 md:p-2 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-gray-300 hover:text-white border border-white/15 transition-colors cursor-pointer"
              aria-label="Close Navbar"
            >
              <X className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </header>

      {/* ─────────────────────────────────────────────────────────────
          MOBILE FULL-SCREEN GLASS DRAWER (FOR PHONES & TOUCH SCREENS)
          Portaled to document.body so GSAP pin-spacers inside <main> can never break DOM reconciliation.
      ───────────────────────────────────────────────────────────── */}
      {mobileMenuOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            className="fixed inset-0 z-[150] md:hidden overflow-y-auto overscroll-contain bg-[#07060d]/96 backdrop-blur-xl px-6 pt-16 pb-10"
          >
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close mobile menu"
              className="fixed top-4 right-4 z-[160] min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/10 active:bg-white/25 border border-white/20 text-white cursor-pointer touch-manipulation"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="min-h-full flex flex-col justify-center max-w-sm mx-auto py-4">
              {/* Hack With India BVUDET Navi Mumbai Official Logo & Title */}
              <div className="mb-5 pb-4 border-b border-white/10 flex flex-col items-center text-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden shadow-[0_0_25px_rgba(230,26,86,0.7)] mb-3 flex items-center justify-center">
                  <img
                    src="/images/hackwithindia-bvudet-logo.png"
                    alt="Hack With India - BVUDET Navi Mumbai"
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
                <span className="text-sm font-round-bold font-black uppercase tracking-wider text-white">
                  HACK WITH INDIA
                </span>
                <span className="text-[11px] uppercase tracking-widest text-[#ff2a6d] font-black mt-1">
                  BVUDET NAVI MUMBAI • HACK WITH MUMBAI 4.0
                </span>
              </div>

              <nav aria-label="Mobile Navigation Links" className="space-y-2 mb-6 text-center">
                {[...leftLinks, ...rightLinks].map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    onClick={(e) => handleLinkClick(e, l.href)}
                    className="block text-xl sm:text-2xl font-round-bold font-black text-white active:text-pink hover:text-pink uppercase py-2.5 border-b border-white/10 transition-colors text-center touch-manipulation"
                  >
                    {l.label}
                  </a>
                ))}
              </nav>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenRegister?.("team");
                  }}
                  className="w-full bg-[#e61a56] hover:bg-[#d4154d] text-white font-round-bold font-black text-sm uppercase tracking-wider py-3.5 rounded-full text-center cursor-pointer shadow-[0_0_20px_rgba(230,26,86,0.6)] border border-white/20 touch-manipulation"
                >
                  REGISTER SQUAD ON UNSTOP ↗
                </button>
              </div>

              <div className="mt-6 text-center">
                <p className="text-[11px] text-neutral-400 font-bold uppercase tracking-widest">
                  ORGANISED BY HACK WITH INDIA • BVUDET NAVI MUMBAI
                </p>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default NavBar;
