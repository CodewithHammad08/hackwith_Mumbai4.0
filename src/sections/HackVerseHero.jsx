import { useState, useEffect, useRef } from "react";
import { HACKATHON_DETAILS } from "../constants/hackathonData";

const HackVerseHero = ({ onOpenRegister, onOpenSponsors }) => {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);

  // Only decode/play the 10MB background video while section is near the viewport
  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { rootMargin: "250px 0px" }
    );
    io.observe(section);
    return () => io.disconnect();
  }, []);
  // Live real-time countdown timer matching screenshot values
  const [timeLeft, setTimeLeft] = useState({
    days: "80",
    hours: "12",
    minutes: "45",
    seconds: "59",
  });

  useEffect(() => {
    const target = new Date("2027-02-27T00:00:00").getTime();
    const calculate = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setTimeLeft({
          days: "00",
          hours: "00",
          minutes: "00",
          seconds: "00",
        });
        return;
      }
      setTimeLeft({
        days: String(Math.floor(diff / 86400000)).padStart(2, "0"),
        hours: String(Math.floor((diff % 86400000) / 3600000)).padStart(2, "0"),
        minutes: String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0"),
        seconds: String(Math.floor((diff % 60000) / 1000)).padStart(2, "0"),
      });
    };
    calculate();
    const timer = setInterval(calculate, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      id="hackverse-hero"
      ref={sectionRef}
      className="relative z-30 w-full pt-18 pb-8 sm:pt-20 sm:pb-16 md:py-24 px-3.5 sm:px-6 md:px-12 lg:px-16 overflow-hidden bg-[#07060f] md:bg-transparent"
    >
      {/* Background Video: natural 16:9 ratio on mobile with feathered dusk blend; full-bleed object-cover on desktop */}
      <div className="hackverse-bg-video-wrapper absolute inset-0 size-full pointer-events-none overflow-hidden select-none z-0 bg-[#07060f] md:bg-transparent">
        <div
          aria-hidden="true"
          className="md:hidden absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 95% 55% at 50% 46%, rgba(122,42,102,0.34) 0%, rgba(22,16,38,0.65) 58%, #07060f 100%)",
          }}
        />
        <div className="w-full h-full flex items-center justify-center md:block pb-6 md:pb-0">
          <video
            ref={videoRef}
            loop
            muted
            playsInline
            preload="metadata"
            poster="/images/posters/hackverse-poster.webp"
            className="w-full aspect-video md:aspect-auto md:h-full object-contain md:object-cover object-center max-md:[mask-image:linear-gradient(to_bottom,transparent_0%,black_12%,black_88%,transparent_100%)] max-md:[-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_12%,black_88%,transparent_100%)]"
            src="/videos/hackverse-bg.mp4"
          />
        </div>
        <div
          aria-hidden="true"
          className="md:hidden absolute inset-0 bg-gradient-to-b from-[#07060f]/75 via-transparent to-[#07060f]/82"
        />
      </div>

      <div className="max-w-6xl mx-auto w-full relative z-10">
        
        {/* Hero Content: Top title block leaves middle open on mobile so characters & GTA VI centerpiece show through */}
        <div className="max-w-3xl flex flex-col items-start text-left">
            
            {/* Kicker Tag */}
            <div className="mb-2.5 sm:mb-6">
              <span className="inline-block font-inter text-[10px] sm:text-[11px] font-bold tracking-[0.22em] sm:tracking-[0.25em] uppercase px-3 sm:px-3.5 py-1 sm:py-1.5 bg-[#f6efe2] text-[#1a1612] border-2 border-[#1a1612] shadow-[3px_3px_0px_#000] transform -rotate-2 select-none">
                HACK-VERSE · BVUDET NM
              </span>
            </div>

            {/* Headline with 3D Glitch & Gradient */}
            <h1 className="d gl text-[42px] xs:text-[50px] sm:text-[82px] md:text-[98px] lg:text-[108px] leading-[0.92] tracking-tight uppercase text-[#f6efe2] mb-2.5 sm:mb-4 select-none drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)]">
              HACK WITH<br />
              <span className="g">MUMBAI 4.0</span>
            </h1>

            {/* Subtitle */}
            <p className="font-inter text-xs xs:text-sm sm:text-base md:text-lg text-[#f6efe2] max-w-[92%] sm:max-w-xl leading-snug sm:leading-relaxed mb-28 xs:mb-32 sm:mb-4 drop-shadow-[0_2px_12px_rgba(0,0,0,0.98)]">
              <strong className="text-[#ffd23f]">BUILD. ADAPT. ENGINEER. VALIDATE. DEFEND.</strong> Build for Bharat • 27–28 Feb 2027 • 7 Tracks • 4 Feature Drops • Offline – BVUDET, Navi Mumbai.
            </p>

            {/* 5 Wanted Level Stars */}
            <div className="flex items-center gap-1.5 text-xl sm:text-2xl text-[#ff8a3d] mb-3 sm:mb-6 select-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]" aria-label="5 Stars">
              <span className="hover:scale-125 transition-transform cursor-default">★</span>
              <span className="hover:scale-125 transition-transform cursor-default">★</span>
              <span className="hover:scale-125 transition-transform cursor-default">★</span>
              <span className="hover:scale-125 transition-transform cursor-default">★</span>
              <span className="hover:scale-125 transition-transform cursor-default">★</span>
            </div>

            {/* Live Real-Time Countdown Boxed Cards */}
            <div className="grid grid-cols-4 gap-1.5 sm:gap-3 w-full max-w-[310px] sm:w-auto sm:max-w-none sm:flex sm:items-center mb-3.5 sm:mb-6">
              {[
                { value: timeLeft.days, label: "DAYS" },
                { value: timeLeft.hours, label: "HRS" },
                { value: timeLeft.minutes, label: "MIN" },
                { value: timeLeft.seconds, label: "SEC" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="border-2 sm:border-3 border-[#1a1612] bg-[#f6efe2] text-[#1a1612] px-1.5 py-2 sm:px-4 sm:py-2.5 min-w-0 sm:min-w-[74px] text-center shadow-[3px_3px_0px_#19b5a5] rounded-sm select-none"
                >
                  <b className="d text-xl xs:text-2xl sm:text-3xl lg:text-4xl leading-none block text-[#1a1612]">
                    {item.value}
                  </b>
                  <small className="font-inter text-[8px] xs:text-[9px] sm:text-[10px] font-bold tracking-[0.14em] sm:tracking-[0.2em] text-[#6f6455] uppercase mt-1 block">
                    {item.label}
                  </small>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 sm:gap-3.5 flex-wrap">
              <a
                href={HACKATHON_DETAILS.unstopUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onOpenRegister?.("team")}
                className="inline-flex items-center justify-center min-h-[44px] bg-[#f6efe2] hover:bg-white text-[#1a1612] px-5 sm:px-7 py-3 border-3 border-[#1a1612] rounded-md font-inter font-bold text-xs sm:text-sm tracking-[0.08em] uppercase shadow-[4px_4px_0px_#ff3d8b] hover:shadow-[6px_6px_0px_#ff3d8b] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all cursor-pointer select-none"
              >
                REGISTER
              </a>

              <a
                href="/sponsors"
                onClick={(e) => {
                  if (onOpenSponsors) {
                    e.preventDefault();
                    onOpenSponsors();
                  }
                }}
                aria-label="Open Hack With Mumbai 4.0 Sponsors Page"
                className="inline-flex items-center justify-center min-h-[44px] bg-black/65 hover:bg-black/90 text-[#f6efe2] px-5 sm:px-7 py-3 border-3 border-[#1a1612] rounded-md font-inter font-bold text-xs sm:text-sm tracking-[0.08em] uppercase shadow-[4px_4px_0px_#ff3d8b] hover:shadow-[6px_6px_0px_#ff3d8b] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all cursor-pointer select-none"
              >
                SPONSOR US?
              </a>
            </div>

        </div>

        {/* Feature Stat Band Across Bottom */}
        <div className="mt-6 sm:mt-16 grid grid-cols-4 border-2 sm:border-3 border-[#1a1612] bg-[#f6efe2] text-[#1a1612] shadow-[4px_4px_0px_#19b5a5] sm:shadow-[5px_5px_0px_#19b5a5] rounded-md overflow-hidden select-none">
          <div className="p-2.5 sm:p-5 text-center border-r-2 border-[#cfc2ab]">
            <b className="d g text-2xl sm:text-4xl block leading-none">36H</b>
            <small className="font-inter text-[8px] sm:text-[10px] tracking-[0.08em] sm:tracking-[0.2em] text-[#6f6455] uppercase block mt-1 font-bold">CONTINUOUS</small>
          </div>
          <div className="p-2.5 sm:p-5 text-center border-r-2 border-[#cfc2ab]">
            <b className="d g text-2xl sm:text-4xl block leading-none">7</b>
            <small className="font-inter text-[8px] sm:text-[10px] tracking-[0.08em] sm:tracking-[0.2em] text-[#6f6455] uppercase block mt-1 font-bold">TRACKS</small>
          </div>
          <div className="p-2.5 sm:p-5 text-center border-r-2 border-[#cfc2ab]">
            <b className="d g text-2xl sm:text-4xl block leading-none">₹1.5L</b>
            <small className="font-inter text-[8px] sm:text-[10px] tracking-[0.08em] sm:tracking-[0.2em] text-[#6f6455] uppercase block mt-1 font-bold">6 CASH AWARDS</small>
          </div>
          <div className="p-2.5 sm:p-5 text-center">
            <b className="d g text-2xl sm:text-4xl block leading-none">500+</b>
            <small className="font-inter text-[8px] sm:text-[10px] tracking-[0.08em] sm:tracking-[0.2em] text-[#6f6455] uppercase block mt-1 font-bold">PARTICIPANTS</small>
          </div>
        </div>

      </div>
    </section>
  );
};

export default HackVerseHero;
