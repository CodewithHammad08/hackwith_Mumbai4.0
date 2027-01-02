import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, Award, X, Menu } from "lucide-react";
import AudioToggle from "../components/AudioToggle";
import { HACKATHON_DETAILS } from "../constants/hackathonData";

const NAV_LINKS = [
  { id: "about", label: "ABOUT", href: "#about" },
  { id: "domains", label: "TRACKS", href: "#domains" },
  { id: "timeline", label: "TIMELINE", href: "#timeline" },
  { id: "prizes", label: "PRIZES", href: "#prizes" },
  { id: "rulebook", label: "RULEBOOK", href: "#rulebook" },
  { id: "past-events", label: "EDITIONS", href: "#past-events" },
  { id: "rules", label: "FAQ", href: "#rules" },
];

const NavBar = ({ onOpenRegister, onOpenSponsors }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isHeroDone, setIsHeroDone] = useState(false);
  const [activeSection, setActiveSection] = useState("");

  // Reveal desktop floating navbar cleanly after Hero cover reveal completes
  useEffect(() => {
    if (typeof window === "undefined") return;
    const checkScroll = () => {
      const threshold = Math.round(window.innerHeight * 1.35);
      setIsHeroDone(window.scrollY >= threshold);
    };
    checkScroll();
    window.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, []);

  // Track currently visible section for subtle active-link highlighting
  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") return;
    const trackedIds = [...NAV_LINKS.map((l) => l.id), "past-sponsors"];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.01 }
    );

    trackedIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Lock background Lenis/document scroll & support Escape when mobile drawer is open
  useEffect(() => {
    if (typeof window === "undefined") return;
    const lenis = window.lenis;

    if (mobileMenuOpen) {
      lenis?.stop?.();
      document.body.style.overflow = "hidden";
    } else {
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
      document.body.style.overflow = "";
      lenis?.start?.();
    };
  }, [mobileMenuOpen]);

  const handleGoToSponsors = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setMobileMenuOpen(false);
    document.body.style.overflow = "";
    if (onOpenSponsors) {
      onOpenSponsors();
    } else if (typeof window !== "undefined") {
      window.location.assign("/sponsors");
    }
  };

  const handleScrollToSection = (e, href, offset = -96) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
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
            offset,
            duration: 1.25,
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

  return (
    <div id="site-navbar">
      {/* ─────────────────────────────────────────────────────────────
          MOBILE & TABLET TOP BAR (< lg / < 1024px)
      ───────────────────────────────────────────────────────────── */}
      <div className="flex lg:hidden fixed top-3.5 left-3 right-3 z-[110] items-center justify-between gap-2 bg-[rgba(10,8,20,0.94)] backdrop-blur-md border border-white/15 rounded-full px-3 sm:px-5 py-2 sm:py-2.5 shadow-[0_14px_34px_rgba(0,0,0,0.82)]">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="flex items-center gap-2.5 cursor-pointer min-w-0 touch-manipulation text-left"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-[#e61a56]/60 shadow-[0_0_12px_rgba(230,26,86,0.45)] flex items-center justify-center shrink-0">
            <img
              src="/images/hackwithindia-bvudet-logo.png"
              alt="Hack With India BVUDET Navi Mumbai Chapter Official Logo"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <span className="hidden xs:inline-flex items-center gap-1.5 text-xs sm:text-sm font-anton text-white uppercase tracking-wider whitespace-nowrap truncate">
            <b className="d g text-sm sm:text-base font-normal">HWI</b>
            <span className="hidden sm:inline">· HWM 4.0</span>
          </span>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Sponsors Quick Button */}
          <a
            href="/sponsors"
            onClick={handleGoToSponsors}
            className="min-h-[40px] sm:min-h-[42px] px-3 sm:px-3.5 py-1.5 rounded-full border text-[11px] sm:text-xs font-inter font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer touch-manipulation transition-colors bg-[#ffd23f]/12 active:bg-[#ffd23f] text-[#ffd23f] active:text-black border-[#ffd23f]/45"
          >
            <Award className="w-3.5 h-3.5 shrink-0" />
            <span>SPONSORS</span>
          </a>

          {/* Unstop Register CTA */}
          <button
            type="button"
            onClick={() => onOpenRegister?.("team")}
            className="bg-[#e61a56] active:bg-[#d4154d] text-white text-[11px] sm:text-xs font-round-bold font-black uppercase px-3 sm:px-4 min-h-[40px] sm:min-h-[42px] py-1.5 rounded-full flex items-center gap-1 shadow-[0_0_12px_rgba(230,26,86,0.45)] cursor-pointer touch-manipulation"
          >
            <span>UNSTOP</span>
            <ArrowUpRight className="w-3.5 h-3.5 stroke-[3]" />
          </button>

          <AudioToggle />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            className="min-w-[40px] min-h-[40px] sm:min-w-[42px] sm:min-h-[42px] p-2 rounded-full bg-white/10 active:bg-white/25 text-white border border-white/15 flex items-center justify-center cursor-pointer touch-manipulation"
            aria-label={mobileMenuOpen ? "Close mobile menu" : "Open mobile menu"}
          >
            {mobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          CLEAN, SPACIOUS FLOATING GLASS NAVBAR (DESKTOP >= lg)
      ───────────────────────────────────────────────────────────── */}
      <header
        aria-hidden={!isHeroDone}
        className={`hidden lg:flex fixed top-5 left-1/2 -translate-x-1/2 z-[110] w-[96vw] max-w-[1440px] items-center justify-between gap-3 xl:gap-6 rounded-full bg-[rgba(10,8,20,0.92)] backdrop-blur-md border border-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.16),0_20px_50px_rgba(0,0,0,0.82)] px-5 xl:px-7 py-2.5 xl:py-3.5 select-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isHeroDone
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-4 pointer-events-none"
        }`}
      >
        {/* Brand Identity (Left) */}
        <a
          href="#hackverse-hero"
          onClick={(e) => handleScrollToSection(e, "#hackverse-hero", -20)}
          className="flex items-center gap-3 shrink-0 group cursor-pointer"
          title="HackWithMumbai 4.0 • HackWithIndia BVUDET"
        >
          <div className="w-11 h-11 xl:w-12 xl:h-12 rounded-full overflow-hidden border border-[#e61a56]/70 bg-[#141220] shadow-[0_0_18px_rgba(230,26,86,0.45)] group-hover:scale-105 transition-transform duration-200 shrink-0">
            <img
              src="/images/hackwithindia-bvudet-logo.png"
              alt="Hack With India - BVUDET Navi Mumbai"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <div className="leading-none">
            <span className="block font-anton text-lg xl:text-xl tracking-wider text-white group-hover:text-[#fff9cb] transition-colors whitespace-nowrap">
              HWM <span className="text-[#e63946]">4.0</span>
            </span>
            <span className="block font-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase whitespace-nowrap mt-0.5">
              HWI • BVUDET
            </span>
          </div>
        </a>

        {/* Primary Section Links (Center) */}
        <nav aria-label="Primary Navigation" className="flex items-center justify-center gap-1 xl:gap-2 min-w-0">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleScrollToSection(e, link.href)}
                className={`relative px-2.5 xl:px-4 py-2 xl:py-2.5 rounded-full text-xs xl:text-[13px] font-inter font-bold uppercase tracking-[0.1em] xl:tracking-[0.12em] whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                  isActive
                    ? "text-[#ffd23f]"
                    : "text-zinc-300 hover:text-white hover:bg-white/[0.07]"
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 left-1/2 -translate-x-1/2 w-5 h-[2px] rounded-full bg-[#ffd23f]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Action Buttons (Right): Sponsors + Audio + Register CTA */}
        <div className="flex items-center gap-2.5 xl:gap-3 shrink-0">
          <a
            href="/sponsors"
            onClick={handleGoToSponsors}
            className="inline-flex items-center gap-2 px-4 xl:px-5 py-2 xl:py-2.5 rounded-full border text-xs xl:text-[13px] font-inter font-extrabold uppercase tracking-[0.1em] whitespace-nowrap cursor-pointer transition-all duration-200 bg-[#ffd23f]/12 hover:bg-[#ffd23f] text-[#ffd23f] hover:text-black border-[#ffd23f]/55 hover:border-[#ffd23f]"
          >
            <Award className="w-4 h-4 shrink-0" />
            <span>SPONSORS</span>
          </a>

          <AudioToggle />

          <a
            href={HACKATHON_DETAILS.unstopUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              if (onOpenRegister) {
                e.preventDefault();
                onOpenRegister("team");
              }
            }}
            className="bg-[#e61a56] hover:bg-[#d4154d] text-white px-4 xl:px-6 py-2 xl:py-2.5 rounded-full font-round-bold font-black text-xs xl:text-[13px] uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-all duration-200 hover:scale-[1.03] active:scale-95 shadow-[0_0_18px_rgba(230,26,86,0.48)] border border-white/20 whitespace-nowrap"
          >
            <span className="xl:hidden">REGISTER</span>
            <span className="hidden xl:inline">REGISTER NOW</span>
            <ArrowUpRight className="w-4 h-4 stroke-[3]" />
          </a>
        </div>
      </header>

      {/* ─────────────────────────────────────────────────────────────
          MOBILE & TABLET FULL-SCREEN DRAWER (< lg)
          Portaled to document.body to stay isolated from GSAP pin-spacers.
      ───────────────────────────────────────────────────────────── */}
      {mobileMenuOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            className="fixed inset-0 z-[150] lg:hidden overflow-y-auto overscroll-contain bg-[#07060d]/96 backdrop-blur-xl px-6 pt-16 pb-10"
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
              {/* Brand Header */}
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
                  BVUDET NAVI MUMBAI • HACKWITHMUMBAI 4.0
                </span>
              </div>

              <nav aria-label="Mobile Navigation Links" className="space-y-1.5 mb-6 text-center">
                {[...NAV_LINKS, { id: "past-sponsors", label: "SPONSORS", href: "/sponsors" }].map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={(e) =>
                      link.id === "past-sponsors"
                        ? handleGoToSponsors(e)
                        : handleScrollToSection(e, link.href)
                    }
                    className={`block text-xl sm:text-2xl font-round-bold font-black uppercase py-2.5 border-b border-white/10 transition-colors text-center touch-manipulation ${
                      link.id === "past-sponsors"
                        ? "text-[#ffd23f] hover:text-white"
                        : "text-white active:text-pink hover:text-pink"
                    }`}
                  >
                    {link.label}
                  </a>
                ))}
              </nav>

              <div className="space-y-3">
                <a
                  href="/sponsors"
                  onClick={handleGoToSponsors}
                  className="w-full bg-[#ffd23f]/15 hover:bg-[#ffd23f] text-[#ffd23f] hover:text-black border border-[#ffd23f]/55 font-round-bold font-black text-xs sm:text-sm uppercase tracking-wider py-3 rounded-full flex items-center justify-center gap-2 cursor-pointer transition-colors touch-manipulation"
                >
                  <Award className="w-4 h-4" />
                  <span>VIEW SPONSORS &amp; PARTNER WITH US</span>
                </a>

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
                  ORGANISED BY HACKWITHINDIA • BVUDET NAVI MUMBAI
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
