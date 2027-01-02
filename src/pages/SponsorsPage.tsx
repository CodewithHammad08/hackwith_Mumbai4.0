import React, { useEffect } from "react";
import {
  ArrowLeft,
  ArrowDown,
  Briefcase,
  FileText,
  Layers,
  Mail,
  MapPin,
  Megaphone,
  MessageCircle,
  Phone,
  Rocket,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import MetroHero from "@/components/ui/scroll-locked-video-hero";
import WhySponsorIntroSection from "@/components/sponsors/WhySponsorIntroSection";
import WhyPartnerSection from "@/components/sponsors/WhyPartnerSection";
import AudioToggle from "../components/AudioToggle";
import { bgmAudio } from "../utils/bgmAudio";
import { HACKATHON_DETAILS } from "../constants/hackathonData";
import { CLUB_FOOTER_DATA, ORGANIZER_DIRECTORY } from "../constants/clubFooterData";

export interface SponsorsPageProps {
  onBackToHome: () => void;
}

const MORE_THAN_BRANDING_ITEMS = [
  {
    title: "Recruitment Opportunities",
    description:
      "Identify promising talent and connect with potential future employees.",
    icon: Briefcase,
    accent: "#05d9e8",
  },
  {
    title: "Product & Technology Exposure",
    description:
      "Introduce your products, services, APIs, and platforms to aspiring developers.",
    icon: Layers,
    accent: "#ff3d8b",
  },
  {
    title: "Mentorship Opportunities",
    description:
      "Engage with participants through mentorship sessions and technical guidance.",
    icon: Sparkles,
    accent: "#ffd23f",
  },
  {
    title: "Challenge Sponsorship",
    description:
      "Present real-world problem statements and reward innovative solutions.",
    icon: Target,
    accent: "#e63946",
  },
  {
    title: "On-Ground Activation",
    description:
      "Interact directly with participants through promotional activities and sponsor showcases.",
    icon: Rocket,
    accent: "#19b5a5",
  },
  {
    title: "Digital Reach",
    description:
      "Leverage our social media campaigns and online event presence to strengthen brand awareness.",
    icon: Megaphone,
    accent: "#fff9cb",
  },
];

const IMPACT_METRICS = [
  { value: "500+", label: "Expected Participants" },
  { value: "100+", label: "Teams" },
  { value: "36 Hours", label: "of Innovation" },
  { value: "₹1,50,000", label: "Prize Pool" },
];

export const SponsorsPage: React.FC<SponsorsPageProps> = ({ onBackToHome }) => {
  useEffect(() => {
    document.title =
      "Why Sponsor Us? | HackWithMumbai 4.0 • BVUDET Navi Mumbai";
    bgmAudio.setIntroMode(false);
    bgmAudio.initAutoPlay();
    window.scrollTo(0, 0);
    return () => {
      document.title =
        "Hack With Mumbai 4.0 | 36-Hr Hackathon, BVUDET Navi Mumbai";
    };
  }, []);

  const scrollToSection = (id: string) => {
    window.dispatchEvent(new CustomEvent("metro-hero-unlock"));
    requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#07060f] text-white selection:bg-[#ff3d8b] selection:text-black">
      {/* Sticky Minimal Top Navigation Bar */}
      <header className="fixed top-3.5 left-3 right-3 sm:left-1/2 sm:-translate-x-1/2 sm:w-[94vw] sm:max-w-6xl z-[120] rounded-full bg-[rgba(10,8,20,0.92)] backdrop-blur-md border border-white/15 px-3 sm:px-6 py-2 flex items-center justify-between gap-2 shadow-[0_14px_34px_rgba(0,0,0,0.75)]">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onBackToHome();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white font-mono text-[11px] font-bold uppercase tracking-wider transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Main Site</span>
          </a>

          <div className="flex items-center gap-2 min-w-0">
            <img
              src="/images/hackwithindia-bvudet-logo.png"
              alt="Hack With India BVUDET Logo"
              className="w-8 h-8 rounded-full border border-[#e61a56]/70 object-cover shrink-0"
            />
            <div className="leading-none truncate">
              <span className="block font-anton text-sm sm:text-base tracking-wider text-white">
                HWM <span className="text-[#e63946]">4.0</span>{" "}
                <span className="text-[#ffd23f] hidden sm:inline">
                  // SPONSORS
                </span>
              </span>
            </div>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-4 text-xs font-mono font-bold uppercase tracking-wider text-zinc-300">
          <button
            type="button"
            onClick={() => scrollToSection("why-partner")}
            className="hover:text-[#ffd23f] transition-colors cursor-pointer"
          >
            Why Partner
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("more-than-branding")}
            className="hover:text-[#ffd23f] transition-colors cursor-pointer"
          >
            Value
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("sponsor-impact")}
            className="hover:text-[#ffd23f] transition-colors cursor-pointer"
          >
            Impact
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("past-sponsors-archive")}
            className="hover:text-[#ffd23f] transition-colors cursor-pointer"
          >
            Past Sponsors
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <AudioToggle />
          <a
            href={`mailto:${CLUB_FOOTER_DATA.email}?subject=Sponsorship%20Inquiry%20-%20HackWithMumbai%204.0`}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-5 py-2 rounded-full bg-[#ffd23f] hover:bg-white text-black font-round-bold text-[11px] sm:text-xs font-black uppercase tracking-wider shadow-[0_0_16px_rgba(255,210,63,0.35)] transition-colors shrink-0"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Become a Sponsor</span>
          </a>
        </div>
      </header>

      {/* 1. SCROLL-LOCKED VIDEO HERO LANDING ANIMATION */}
      <section
        aria-label="Sponsors Landing Experience"
        className="relative w-full"
      >
        <MetroHero
          videoSrc="/videos/sponsor-hero.mp4"
          posterSrc="/images/posters/sponsor-hero-poster.webp"
          title="WHY SPONSOR US?"
          tagline="Be a Part of Innovation. Invest in the Future."
          scrollHint="SCROLL TO ENTER"
          scrubDistance={1350}
          unlockOnComplete={true}
          nextSectionId="why-sponsor-intro"
          signature={false}
          actionSlot={
            <div className="absolute left-4 sm:left-8 bottom-5 z-20 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/70 hover:bg-[#ffd23f] text-[#fff9cb] hover:text-black border border-white/25 hover:border-[#ffd23f] font-mono text-[11px] font-bold uppercase tracking-wider backdrop-blur-md transition-colors cursor-pointer"
              >
                <span>Skip Intro</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>
          }
        />
      </section>

      {/* 2. WHY SPONSOR US? INTRO */}
      <WhySponsorIntroSection />

      {/* 3. WHY PARTNER WITH US? (01 – 06) */}
      <WhyPartnerSection />

      {/* 4. MORE THAN JUST BRANDING */}
      <section
        id="more-than-branding"
        className="relative py-20 sm:py-24 px-4 sm:px-6 md:px-12 border-t border-white/10 bg-[#0b0916]"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#05d9e8] mb-2">
              MUTUAL VALUE EXCHANGE
            </span>
            <h2 className="d text-3xl sm:text-5xl md:text-6xl text-white">
              MORE THAN JUST <span className="g">BRANDING</span>
            </h2>
            <p className="font-inter text-sm sm:text-base text-zinc-300 mt-3 leading-relaxed">
              We believe sponsorship should create value for both sides. Our
              partnerships are designed to offer meaningful engagement
              opportunities beyond traditional logo placements.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {MORE_THAN_BRANDING_ITEMS.map((perk) => {
              const Icon = perk.icon;
              return (
                <div
                  key={perk.title}
                  className="rounded-2xl bg-[#120f21] border border-white/12 p-5 sm:p-6 flex items-start gap-4 hover:border-[#ffd23f]/50 transition-colors"
                >
                  <div
                    className="w-11 h-11 rounded-xl bg-white/[0.05] border border-white/15 flex items-center justify-center shrink-0"
                    style={{ color: perk.accent }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-round-bold text-sm sm:text-base font-black uppercase text-white mb-1.5">
                      {perk.title}
                    </h3>
                    <p className="font-inter text-xs sm:text-sm text-zinc-300 leading-relaxed">
                      {perk.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. THE IMPACT YOU HELP CREATE */}
      <section
        id="sponsor-impact"
        className="relative py-20 sm:py-24 px-4 sm:px-6 md:px-12 border-t border-white/10 bg-[#07060f]"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#ffd23f] mb-2">
              REAL ECOSYSTEM OUTCOMES
            </span>
            <h2 className="d text-3xl sm:text-5xl md:text-6xl text-white">
              THE IMPACT YOU <span className="g">HELP CREATE</span>
            </h2>
            <p className="font-inter text-sm sm:text-base text-zinc-300 mt-4 leading-relaxed">
              By sponsoring HackWithMumbai 4.0, you are not simply supporting an
              event. You are investing in young talent, encouraging innovation,
              creating industry-academia connections, and helping transform ideas
              into meaningful solutions.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {IMPACT_METRICS.map((metric) => (
              <div
                key={metric.label}
                className="rounded-2xl bg-[#100d1d] border border-white/15 p-5 sm:p-6 text-center shadow-[4px_4px_0px_#e63946] hover:border-[#ffd23f]/65 transition-colors"
              >
                <div className="d g text-3xl sm:text-5xl leading-none mb-2">
                  {metric.value}
                </div>
                <div className="font-round-bold text-xs sm:text-sm font-black uppercase tracking-wider text-white">
                  {metric.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PAST SPONSORS ARCHIVE */}
      <section
        id="past-sponsors-archive"
        className="relative py-20 sm:py-24 px-4 sm:px-6 md:px-12 border-t border-white/10 bg-[#0a0814]"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#ffd23f] mb-2">
              <Users className="w-3.5 h-3.5" />
              PAST PARTNERS &amp; SPONSORS
            </span>
            <h2 className="d text-3xl sm:text-5xl md:text-6xl text-white">
              BRANDS THAT <span className="g">BACKED US</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-stretch justify-center gap-4 sm:gap-6">
            {HACKATHON_DETAILS.sponsors.map((sponsor) => {
              const isDark = sponsor.theme === "dark";
              return (
                <div
                  key={sponsor.id || sponsor.name}
                  className={`w-[calc(50%-0.5rem)] sm:w-[205px] md:w-[215px] border-3 border-black rounded-xl p-4 sm:p-5 flex flex-col items-center justify-between gap-3 shadow-[5px_5px_0px_#e63946] ${
                    isDark
                      ? "bg-[#131020] text-white"
                      : "bg-[#f8f7f2] text-[#14111c]"
                  }`}
                >
                  <div className="w-full h-20 flex items-center justify-center p-1.5">
                    <img
                      src={sponsor.logo}
                      alt={`${sponsor.name} — HackWithMumbai Past Sponsor`}
                      loading="lazy"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div
                    className={`w-full pt-2.5 border-t text-center ${
                      isDark ? "border-white/15" : "border-black/15"
                    }`}
                  >
                    <div className="font-round-bold text-xs sm:text-sm font-black uppercase">
                      {sponsor.name}
                    </div>
                    <span
                      className={`inline-block font-mono text-[9px] font-bold uppercase tracking-widest mt-1 ${
                        isDark ? "text-[#ffd23f]" : "text-[#e63946]"
                      }`}
                    >
                      {sponsor.role}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. LET'S BUILD SOMETHING IMPACTFUL TOGETHER */}
      <section
        id="sponsor-contact"
        className="relative py-16 sm:py-24 px-4 sm:px-6 md:px-12 border-t border-white/10 bg-[#06050b]"
      >
        <div className="max-w-5xl mx-auto">
          <div className="rounded-2xl bg-[#100d1d] border-2 border-[#ffd23f]/70 p-6 sm:p-10 shadow-[6px_6px_0px_#e63946]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-4">
                <span className="font-mono text-[11px] font-black uppercase tracking-[0.22em] text-[#ffd23f]">
                  PARTNERSHIPS DESK // BVUDET NAVI MUMBAI
                </span>
                <h2 className="d text-3xl sm:text-5xl text-white leading-[0.98]">
                  LET&apos;S BUILD SOMETHING{" "}
                  <span className="g">IMPACTFUL TOGETHER.</span>
                </h2>
                <p className="font-inter text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  Join us as a partner for HackWithMumbai 4.0 and become a part
                  of an experience that brings together talent, technology,
                  creativity, and opportunity.
                </p>

                <p className="font-round-bold text-sm sm:text-base font-black uppercase tracking-wide text-[#fff9cb] pt-1">
                  Your brand. Their ideas. Our collective future.
                </p>

                <div className="space-y-2.5 pt-2 text-xs font-mono text-zinc-300">
                  <a
                    href={`mailto:${CLUB_FOOTER_DATA.email}?subject=Sponsorship%20Inquiry%20-%20HackWithMumbai%204.0`}
                    className="flex items-center gap-2.5 text-[#fff9cb] hover:text-[#ffd23f] transition-colors break-all"
                  >
                    <Mail className="w-4 h-4 text-[#e63946] shrink-0" />
                    <span>{CLUB_FOOTER_DATA.email}</span>
                  </a>
                  <div className="flex items-start gap-2.5 text-zinc-400 font-inter">
                    <MapPin className="w-4 h-4 text-[#05d9e8] shrink-0 mt-0.5" />
                    <span>{CLUB_FOOTER_DATA.campusAddress}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-3">
                  <a
                    href={`mailto:${CLUB_FOOTER_DATA.email}?subject=Sponsorship%20Inquiry%20-%20HackWithMumbai%204.0`}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#ffd23f] hover:bg-white text-black font-round-bold text-xs sm:text-sm font-black uppercase tracking-wider shadow-[4px_4px_0px_#e63946] transition-transform hover:-translate-y-0.5"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Become a Sponsor</span>
                  </a>

                  <a
                    href="/readme/HWI%20BROCHERS%20.pdf#page=12"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.15] border border-white/20 text-[#fff9cb] font-mono text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    <FileText className="w-4 h-4 text-[#ffd23f]" />
                    <span>Sponsor Deck</span>
                  </a>

                  <a
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      onBackToHome();
                    }}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.15] border border-white/20 text-white font-mono text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Main Website</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-3">
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-zinc-400">
                  CORE ORGANISER CONTACTS
                </h3>
                {ORGANIZER_DIRECTORY.map((org) => (
                  <div
                    key={org.id}
                    className="rounded-xl bg-[#090812] border border-white/10 p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-anton text-lg uppercase text-white leading-tight">
                        {org.name}
                      </div>
                      <div
                        className="font-mono text-[10px] font-bold uppercase tracking-widest mt-0.5"
                        style={{ color: org.accentColor }}
                      >
                        {org.role}
                      </div>
                      {org.phone && (
                        <div className="font-mono text-[11px] text-zinc-400 mt-1">
                          {org.phone}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {org.primaryContactUrl && (
                        <a
                          href={org.primaryContactUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`WhatsApp ${org.name}`}
                          className="w-10 h-10 rounded-full bg-[#091c15] border border-[#19b5a5]/50 text-[#4ade80] hover:text-white flex items-center justify-center transition-colors"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                      )}
                      {org.phone && (
                        <a
                          href={`tel:${org.phone.replace(/\s+/g, "")}`}
                          aria-label={`Call ${org.name}`}
                          className="w-10 h-10 rounded-full bg-white/[0.05] border border-white/15 text-zinc-300 hover:text-white flex items-center justify-center transition-colors"
                        >
                          <Phone className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SponsorsPage;
