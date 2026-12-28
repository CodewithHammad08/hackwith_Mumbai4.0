import { useState } from "react";
import { Wifi, Coffee, Trophy, Terminal, X } from "lucide-react";
import { HeroScrub } from "../components/ui/hero-scrub";

const PostCard = ({ onOpenRegister }) => {
  const [showPerks, setShowPerks] = useState(false);

  const perks = [
    {
      icon: <Wifi className="w-5 h-5 text-cyan-400" />,
      title: "High-Speed Wi-Fi & Power",
      desc: "On-campus workspace with power sockets, extension boards, high-speed Wi-Fi and technical support.",
    },
    {
      icon: <Coffee className="w-5 h-5 text-yellow" />,
      title: "8 Meals Included + Outstation Stay",
      desc: "Day 1: breakfast, lunch, evening snacks, dinner & midnight snacks. Day 2: early breakfast, lunch & evening snacks. Free 1-night pre-event stay for other-state teams (own food for that stay).",
    },
    {
      icon: <Terminal className="w-5 h-5 text-green-400" />,
      title: "Pre-Event & On-Site Mentorship",
      desc: "Mentoring rounds before the hackathon plus industry mentors guiding teams through all 4 Feature Drops.",
    },
    {
      icon: <Trophy className="w-5 h-5 text-pink" />,
      title: "Goodies, AI Credits & .xyz Domains",
      desc: "Participant benefits include exclusive goodies, AI credits, .xyz domains and certificates.",
    },
  ];

  return (
    <div className="relative">
      <HeroScrub
        topHeading="LEONIDA"
        bottomHeading="KEYS"
        badge="ARENA EXPERIENCE • 36H NON-STOP WAR ROOM"
        subtitle="36H NON-STOP WAR ROOM • BVUDET NM CAMPUS"
        ctaLabel="EXPLORE 36H ARENA PERKS & SWAG"
        frameCount={181}
        onCtaClick={() => setShowPerks(true)}
      />

      {/* Interactive Perks Popup */}
      {showPerks && (
        <div className="fixed inset-0 z-[180] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md">
          <div className="comic-box bg-[#fff9cb] text-black max-w-lg w-full max-h-[90dvh] overflow-y-auto overscroll-contain p-5 sm:p-6 md:p-8 rounded-xl relative shadow-[8px_8px_0px_#e63946] animate-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => setShowPerks(false)}
              aria-label="Close Arena Perks popup"
              className="sticky top-0 ml-auto float-right w-11 h-11 flex items-center justify-center bg-white/80 hover:bg-black hover:text-white rounded-md border border-black/15 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="comic-badge text-[11px] px-2.5 py-1 bg-[#e63946] text-white">
              ARENA EXPERIENCE • ORGANISED BY HACK WITH INDIA
            </span>
            <h3 className="font-round-bold text-2xl md:text-3xl font-black uppercase mt-2 mb-4">
              HACK WITH MUMBAI 4.0 ARENA
            </h3>

            <div className="space-y-3.5 mb-6">
              {perks.map((p) => (
                <div
                  key={p.title}
                  className="flex items-start gap-3 bg-white/60 p-3 rounded-lg border border-black/20"
                >
                  <div className="p-2 bg-black rounded-md shrink-0">
                    {p.icon}
                  </div>
                  <div>
                    <h4 className="font-round-bold text-sm font-black uppercase">
                      {p.title}
                    </h4>
                    <p className="text-xs text-neutral-800 font-sans">
                      {p.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                setShowPerks(false);
                onOpenRegister?.("team");
              }}
              className="w-full comic-box bg-[#e63946] hover:bg-[#d62839] text-white py-3 font-round-bold font-black text-sm uppercase tracking-wider cursor-pointer"
            >
              REGISTER SQUAD ON UNSTOP
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostCard;
