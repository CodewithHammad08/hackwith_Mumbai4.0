import { Sparkles } from "lucide-react";
import { PAST_EVENTS, HWI_COMMUNITY_STATS } from "../constants/pastEventsData";
import { VektorLabGallery } from "../components/ui/image-gallery";

const PreviousEvents = ({ onOpenRegister }) => {
  return (
    <section
      id="past-events"
      className="relative pt-24 md:pt-24 pb-0 px-0 z-30 overflow-x-clip bg-[#090812] border-t-2 border-black"
    >
      {/* Subtle Ambient Crimson Radial Glow */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[720px] h-[520px] bg-[radial-gradient(circle,rgba(230,57,70,0.14)_0%,transparent_70%)]"
        aria-hidden="true"
      />

      {/* Section Header & Community Metrics (padded container, above full-bleed gallery) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 relative z-10 pb-6 md:pb-8">
        <div className="text-center mb-10 md:mb-12">
          <div className="inline-block mb-3">
            <span className="tag !rotate-0 mb-0 text-xs sm:text-sm px-4 py-1.5 uppercase font-bold inline-flex items-center gap-2 bg-[#ffd23f] text-black shadow-[3px_3px_0px_#000]">
              <Sparkles className="w-4 h-4 text-[#e63946]" />
              THE BUILDER ARCHIVES • HACK WITH INDIA
            </span>
          </div>

          <h2 className="d text-3xl sm:text-5xl md:text-7xl tracking-tight text-white drop-shadow-[0_4px_20px_rgba(230,57,70,0.5)]">
            <small className="font-inter text-xs md:text-sm tracking-[0.3em] text-[#ff3d8b] mb-2 block font-bold uppercase">
              LEGACY / EDITIONS
            </small>
            PREVIOUS <span className="g">EDITIONS</span>
          </h2>

          <p className="font-inter text-pink text-sm sm:text-base md:text-lg font-bold uppercase tracking-[0.14em] mt-2 max-w-2xl mx-auto">
            From 24-Hour Genesis Sprints &amp; Air-Gapped CTFs to 36-Hour National Arenas
          </p>

          <p className="font-inter text-xs sm:text-sm text-neutral-400 mt-2 max-w-xl mx-auto leading-relaxed">
            Keep scrolling to glide smoothly through all official Hack With Mumbai editions — click any frame to unlock its independent story &amp; photo gallery.
          </p>
        </div>

        {/* Official HWI Community Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 max-w-5xl mx-auto">
          {HWI_COMMUNITY_STATS.map((stat, idx) => (
            <div
              key={idx}
              className="bg-[#151322] border-2 border-black p-3 rounded-xl text-center shadow-[3px_3px_0px_#000]"
            >
              <div className="font-round-bold text-base sm:text-lg lg:text-xl font-black text-[#ffd23f]">
                {stat.value}
              </div>
              <div className="text-[10px] font-black uppercase text-white tracking-wider mt-0.5">
                {stat.label}
              </div>
              <div className="text-[9px] text-gray-400 font-mono">
                {stat.desc}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Full-Screen Width Edge-to-Edge Scroll-Driven WebGL Event Gallery */}
      <VektorLabGallery
        events={PAST_EVENTS}
        brandName="HACK WITH MUMBAI"
        studioCode="HWI ARCHIVE"
        copyrightText="SCROLL TO ORBIT EDITIONS • CLICK ANY CARD FOR FULL GALLERY"
        onOpenRegister={onOpenRegister}
      />
    </section>
  );
};

export default PreviousEvents;
