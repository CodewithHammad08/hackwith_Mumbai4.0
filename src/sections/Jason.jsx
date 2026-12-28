import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Check, Sparkles } from "lucide-react";

const Jason = () => {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    // 1. Desktop-only side-by-side parallax scrub (disabled on <1024px stacked mobile so images never overlap)
    mm.add('(min-width: 1024px)', () => {
      gsap.to('.jason .img-box', {
        scrollTrigger: {
          trigger: '.jason',
          start: 'top center',
          end: '80% center',
          scrub: 1.5,
        },
        y: -180,
        duration: 1,
        ease: 'power1.inOut',
      });
    });

    // 2. Scroll-driven appearance animation for each image
    ['.jason-1', '.jason-2', '.jason-3'].forEach((selector) => {
      gsap.fromTo(
        selector,
        {
          opacity: 0.25,
          scale: 0.94,
          filter: 'brightness(0.7)',
        },
        {
          opacity: 1,
          scale: 1,
          filter: 'brightness(1)',
          ease: 'power2.out',
          scrollTrigger: {
            trigger: selector,
            start: 'top 85%',
            end: 'top 45%',
            scrub: 1,
          },
        }
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="about" className="jason">
      <div className="max-w-xl jason-content z-20">
        
        {/* Top Tag Kicker */}
        <div className="inline-block mb-4 max-w-full">
          <span className="tag !rotate-0 mb-0 text-[10px] sm:text-xs !tracking-[0.14em] sm:!tracking-[0.25em] px-3 sm:px-3.5 py-1.5 font-bold inline-flex items-center gap-1.5 bg-[#fff9cb] text-black shadow-[3px_3px_0px_#000]">
            <Sparkles className="w-3.5 h-3.5 text-[#e63946] shrink-0" />
            <span>NATIONAL INNOVATION MOVEMENT // HACK WITH INDIA</span>
          </span>
        </div>

        {/* Section Headline & Mission */}
        <h2 className="section-h1">ABOUT HWI</h2>
        <h3 className="section-h2">BUILD FOR THE INDIA THAT EXISTS.</h3>
        <p>
          <strong>HackWithMumbai 4.0</strong> is a national-level, offline open innovation hackathon organised by <strong>HackWithIndia – BVUDET Student Chapter</strong>. India needs solutions that keep working when the network drops, the budget is tight, and the user speaks a different language. Teams pick from <strong>7 innovation tracks</strong>, tackle <strong>4 mandatory Feature Drops</strong>, and turn real Bharat challenges into working prototypes in 36 continuous hours — with <strong>zero preliminary elimination round</strong>.
        </p>

        {/* GTA-Style Comic Blueprint Card */}
        <div className="comic-box bg-[#fff9cb] text-black p-5 sm:p-6 my-8 rounded-lg shadow-[6px_6px_0px_#e63946]">
          <div className="flex items-center justify-between border-b-2 border-black pb-3 mb-4">
            <div>
              <span className="text-[10px] font-black uppercase text-[#e63946] tracking-wider block">
                CORE COMMUNITY BLUEPRINT
              </span>
              <h3 className="font-round-bold text-xl sm:text-2xl font-black uppercase leading-tight">
                HOW WE BUILD BUILDERS
              </h3>
            </div>
            <div className="text-right">
              <span className="text-xl sm:text-2xl font-round-bold font-black text-[#e63946]">HWI</span>
              <span className="text-[10px] font-bold block text-neutral-700">Pan-India</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-bold mb-5">
            <div className="flex items-start gap-2 bg-white/75 p-2.5 rounded border border-black/20 shadow-sm">
              <Check className="w-4 h-4 text-[#e63946] shrink-0 mt-0.5" />
              <div>
                <strong className="block text-black uppercase tracking-tight">HIGH-OCTANE HACKATHONS</strong>
                <span className="text-neutral-700 text-[11px] leading-snug">36-hour sprint arenas to design, ship & pitch production-grade software and hardware.</span>
              </div>
            </div>

            <div className="flex items-start gap-2 bg-white/75 p-2.5 rounded border border-black/20 shadow-sm">
              <Check className="w-4 h-4 text-[#e63946] shrink-0 mt-0.5" />
              <div>
                <strong className="block text-black uppercase tracking-tight">1-ON-1 MENTORSHIP</strong>
                <span className="text-neutral-700 text-[11px] leading-snug">Direct technical reviews and war-room guidance from seasoned industry architects.</span>
              </div>
            </div>

            <div className="flex items-start gap-2 bg-white/75 p-2.5 rounded border border-black/20 shadow-sm">
              <Check className="w-4 h-4 text-[#e63946] shrink-0 mt-0.5" />
              <div>
                <strong className="block text-black uppercase tracking-tight">DEEP-DIVE WORKSHOPS</strong>
                <span className="text-neutral-700 text-[11px] leading-snug">Zero-fluff masterclasses on AI/ML, Cloud Architecture, Systems & Full-Stack.</span>
              </div>
            </div>

            <div className="flex items-start gap-2 bg-white/75 p-2.5 rounded border border-black/20 shadow-sm">
              <Check className="w-4 h-4 text-[#e63946] shrink-0 mt-0.5" />
              <div>
                <strong className="block text-black uppercase tracking-tight">HANDS-ON INNOVATION</strong>
                <span className="text-neutral-700 text-[11px] leading-snug">From abstract logic to functional deployment on Unstop, GitHub & cloud infrastructure.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Left Column Image (Appears driven by scroll) */}
        <div className="jason-2">
          <img src="/images/hwi-about-2.jpg" alt="Hack With Mumbai Organizing Team" />
        </div>
      </div>

      {/* Right Column Images (Preserving desktop layout; balanced mobile spacing with zero overlap) */}
      <div className="space-y-6 lg:space-y-5 mt-0 lg:mt-96 img-box z-10 w-full lg:w-auto">
        <div className="jason-1">
          <img src="/images/hwi-about-1.jpg" alt="Hack With Mumbai 2.0 Builders Community" />
        </div>
        <div className="jason-3">
          <img src="/images/hwi-about-3.jpg" alt="Hack With India Auditorium Audience & Mentors" />
        </div>
      </div>
    </section>
  );
};

export default Jason;
