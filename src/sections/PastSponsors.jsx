import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Sparkles, Award, Mail, FileText, ArrowUpRight } from "lucide-react";
import { HACKATHON_DETAILS } from "../constants/hackathonData";

const PastSponsors = ({ onOpenSponsors }) => {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);

  useGSAP(
    () => {
      if (!gridRef.current) return;
      gsap.fromTo(
        gridRef.current.children,
        { y: 20, opacity: 0.3, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.45,
          stagger: 0.05,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 98%",
            once: true,
          },
        }
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="past-sponsors"
      ref={sectionRef}
      className="relative pt-24 pb-16 md:py-28 px-4 sm:px-6 md:px-16 z-30 overflow-hidden bg-[#0a0814] border-t-2 border-black"
    >
      {/* Ambient radial accents */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[700px] h-[420px] bg-[radial-gradient(ellipse,rgba(230,57,70,0.12)_0%,transparent_70%)] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center mb-12 md:mb-14">
          <div className="inline-block mb-3">
            <span className="tag !rotate-0 mb-0 text-xs sm:text-sm px-4 py-1.5 uppercase font-bold inline-flex items-center gap-2 bg-[#ffd23f] text-black shadow-[3px_3px_0px_#000]">
              <Award className="w-4 h-4 text-[#e63946]" />
              ARCHIVE // PAST SPONSORS
            </span>
          </div>

          <h2 className="d text-3xl sm:text-5xl md:text-7xl tracking-tight text-white drop-shadow-[0_4px_20px_rgba(230,57,70,0.45)]">
            <small className="font-inter text-xs md:text-sm tracking-[0.3em] text-[#ff3d8b] mb-2 block font-bold">
              SUPPORTED BY INDUSTRY LEADERS
            </small>
            PAST <span className="g">SPONSORS</span>
          </h2>

          <p className="font-inter text-pink text-xs sm:text-sm md:text-base font-bold uppercase tracking-[0.14em] mt-2 max-w-2xl mx-auto">
            Powering Innovation Across Past Hack With Mumbai Editions
          </p>
        </div>

        {/* Centered 9-Logo GTA Comic Cards Grid */}
        <div
          ref={gridRef}
          className="flex flex-wrap items-stretch justify-center gap-3 sm:gap-6"
        >
          {HACKATHON_DETAILS.sponsors.map((sponsor) => {
            const isDark = sponsor.theme === "dark";
            return (
              <div
                key={sponsor.id || sponsor.name}
                className={`w-[calc(50%-0.5rem)] sm:w-[205px] md:w-[215px] comic-box border-3 border-black rounded-xl p-3 sm:p-5 flex flex-col items-center justify-between gap-2.5 sm:gap-3 transition-all duration-300 hover:-translate-y-1.5 shadow-[4px_4px_0px_#e63946] sm:shadow-[5px_5px_0px_#e63946] hover:shadow-[7px_7px_0px_#ffd23f] group ${
                  isDark
                    ? "bg-[#131020] text-white"
                    : "bg-[#f8f7f2] text-[#14111c]"
                }`}
              >
                {/* Logo Viewport */}
                <div className="w-full h-20 sm:h-24 flex items-center justify-center p-1.5 overflow-hidden">
                  <img
                    src={sponsor.logo}
                    alt={`${sponsor.name} — HackWithMumbai Past Sponsor`}
                    loading="lazy"
                    className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                {/* Sponsor Name + Past Sponsor Label */}
                <div
                  className={`w-full pt-2.5 border-t text-center ${
                    isDark ? "border-white/15" : "border-black/15"
                  }`}
                >
                  <div className="font-round-bold text-xs sm:text-sm font-black uppercase tracking-tight leading-tight">
                    {sponsor.name}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[9px] font-mono font-bold uppercase tracking-widest mt-1 ${
                      isDark ? "text-[#ffd23f]" : "text-[#e63946]"
                    }`}
                  >
                    <Sparkles className="w-2.5 h-2.5" />
                    PAST SPONSOR
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Sponsor With Us CTA Card */}
        <div className="mt-12 md:mt-14 max-w-4xl mx-auto comic-box bg-[#141022]/90 border-2 border-[#ffd23f]/70 rounded-2xl p-5 sm:p-7 shadow-[6px_6px_0px_#e63946] flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left">
          <div>
            <span className="inline-block font-mono text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-[#ffd23f] mb-1">
              BE OUR PARTNER // HACK WITH MUMBAI 4.0
            </span>
            <h3 className="font-round-bold text-xl sm:text-2xl md:text-3xl font-black uppercase text-white leading-tight">
              SPONSOR INDIA&apos;S NEXT-GEN BUILDERS
            </h3>
            <p className="font-inter text-xs sm:text-sm text-zinc-300 mt-1 max-w-xl">
              Partner with HackWithIndia BVUDET-NM for Title, Platinum, Gold, Silver, or Bronze sponsorships featuring workshops, problem statements, and direct talent access.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full md:w-auto flex-wrap">
            <a
              href="/sponsors"
              onClick={(e) => {
                if (onOpenSponsors) {
                  e.preventDefault();
                  onOpenSponsors();
                }
              }}
              className="w-full sm:w-auto comic-box-sm bg-[#ffd23f] hover:bg-white text-black px-5 py-3 rounded-lg font-round-bold text-xs sm:text-sm font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-transform hover:-translate-y-0.5 shadow-[4px_4px_0px_#e63946]"
            >
              <span>SPONSOR PORTAL</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </a>

            <a
              href="mailto:hackwithindia.bvdu@gmail.com?subject=Sponsorship%20Inquiry%20-%20Hack%20With%20Mumbai%204.0"
              className="w-full sm:w-auto px-4 py-3 rounded-lg bg-[#e63946] hover:bg-[#d62839] text-white border border-black font-round-bold text-xs sm:text-sm font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>EMAIL US</span>
            </a>

            <a
              href="/readme/HWI%20BROCHERS%20.pdf#page=12"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-4 py-3 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] text-white border border-white/20 font-inter text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
            >
              <FileText className="w-4 h-4 text-[#ffb0c4] shrink-0" />
              <span>DECK</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PastSponsors;
