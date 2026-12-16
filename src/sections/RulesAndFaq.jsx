import { useState, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ShieldCheck, MousePointerClick } from "lucide-react";
import { HACKATHON_DETAILS } from "../constants/hackathonData";

// Hand-drawn sketchy double-ring SVG paths matching organic comic ink feel
const SKETCH_PATHS = [
  "M 100 6 C 149 4, 192 43, 194 98 C 196 154, 154 195, 99 194 C 44 193, 6 152, 7 98 C 8 44, 51 8, 100 6 Z",
  "M 103 9 C 151 11, 190 48, 191 101 C 192 151, 148 190, 97 191 C 46 192, 9 149, 10 99 C 11 49, 55 7, 103 9 Z",
];

// Full-width organic layout framing all 3 centered GTA V characters without overlapping faces
const BUBBLE_LAYOUT = [
  {
    desktopPos: "top-[10%] left-[2%]",
    alignClass: "items-start justify-start",
    origin: "origin-top-left",
    sizeClass: "w-[172px] h-[172px] xl:w-[190px] xl:h-[190px]",
    floatY: [-6, 7, -6],
    rotate: [-2.5, 1.8, -2.5],
    duration: 5.2,
    delay: 0,
    shortLabel: "UNIFIED PRIZE?",
  },
  {
    desktopPos: "top-[2%] left-[19%]",
    alignClass: "items-start justify-center",
    origin: "origin-top",
    sizeClass: "w-[168px] h-[168px] xl:w-[184px] xl:h-[184px]",
    floatY: [5, -6, 5],
    rotate: [1.8, -2.2, 1.8],
    duration: 5.8,
    delay: 0.4,
    shortLabel: "ANY DOMAIN OR STACK?",
  },
  {
    desktopPos: "top-[2%] right-[19%]",
    alignClass: "items-start justify-center",
    origin: "origin-top",
    sizeClass: "w-[168px] h-[168px] xl:w-[184px] xl:h-[184px]",
    floatY: [-6, 5, -6],
    rotate: [2.2, -1.5, 2.2],
    duration: 4.9,
    delay: 0.7,
    shortLabel: "HOW TO REGISTER?",
  },
  {
    desktopPos: "top-[42%] left-[1.5%]",
    alignClass: "items-center justify-start",
    origin: "origin-left",
    sizeClass: "w-[166px] h-[166px] xl:w-[182px] xl:h-[182px]",
    floatY: [6, -5, 6],
    rotate: [-1.8, 2.4, -1.8],
    duration: 5.5,
    delay: 0.25,
    shortLabel: "ONLINE OR OFFLINE?",
  },
  {
    desktopPos: "top-[15%] right-[2%]",
    alignClass: "items-start justify-end",
    origin: "origin-top-right",
    sizeClass: "w-[172px] h-[172px] xl:w-[190px] xl:h-[190px]",
    floatY: [-5, 6, -5],
    rotate: [2.4, -1.9, 2.4],
    duration: 6.1,
    delay: 0.55,
    shortLabel: "CAN BEGINNERS JOIN?",
  },
  {
    desktopPos: "bottom-[4%] left-[9%]",
    alignClass: "items-end justify-start",
    origin: "origin-bottom-left",
    sizeClass: "w-[174px] h-[174px] xl:w-[192px] xl:h-[192px]",
    floatY: [4, -6, 4],
    rotate: [-2.1, 2.0, -2.1],
    duration: 5.4,
    delay: 0.85,
    shortLabel: "INTER-COLLEGE TEAMS?",
  },
  {
    desktopPos: "bottom-[6%] right-[6%]",
    alignClass: "items-end justify-end",
    origin: "origin-bottom-right",
    sizeClass: "w-[172px] h-[172px] xl:w-[188px] xl:h-[188px]",
    floatY: [-6, 4, -6],
    rotate: [1.6, -2.5, 1.6],
    duration: 5.9,
    delay: 0.15,
    shortLabel: "PRIZE DISBURSAL?",
  },
];

const ComicFaqBubble = ({
  faq,
  index,
  layout,
  isActive,
  onHoverStart,
  onHoverEnd,
  onTapToggle,
  floating = true,
}) => {
  const accentColors = ["#ff8a3d", "#ff3d8b", "#6a3df0"];
  const accent = accentColors[index % accentColors.length];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.72, y: 24 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        type: "spring",
        stiffness: 220,
        damping: 18,
        delay: index * 0.07,
      }}
      className={
        floating
          ? `absolute ${layout.desktopPos} ${isActive ? "z-50" : "z-30"}`
          : `relative flex justify-center ${isActive ? "z-40" : "z-10"}`
      }
    >
      <motion.div
        animate={
          isActive
            ? { y: 0, rotate: 0, scale: 1.16 }
            : floating
            ? {
                y: layout.floatY,
                rotate: layout.rotate,
                scale: [1, 1.03, 1],
              }
            : { y: 0, rotate: index % 2 === 0 ? -1.5 : 1.5, scale: 1 }
        }
        transition={
          isActive
            ? { type: "spring", stiffness: 280, damping: 22 }
            : {
                duration: layout.duration,
                repeat: Infinity,
                repeatType: "mirror",
                ease: "easeInOut",
                delay: layout.delay,
              }
        }
        whileHover={{ scale: floating ? 1.18 : 1.04 }}
        whileTap={{ scale: 0.97 }}
        onHoverStart={onHoverStart}
        onHoverEnd={onHoverEnd}
        onClick={onTapToggle}
        role="button"
        tabIndex={0}
        aria-expanded={isActive}
        aria-label={`${faq.q} — ${isActive ? faq.a : "Hover or tap to read answer"}`}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onTapToggle();
          }
        }}
        className={`relative cursor-pointer select-none flex ${
          floating ? `${layout.alignClass} ${layout.origin} ${layout.sizeClass}` : "items-center justify-center w-full min-h-[188px] sm:min-h-[205px]"
        }`}
      >
        {/* Expandable Bubble Shell (morphs cleanly when hovered/active on desktop) */}
        <motion.div
          animate={{
            width: isActive && floating ? "258px" : "100%",
            height: isActive && floating ? "258px" : "100%",
          }}
          transition={{ type: "spring", stiffness: 300, damping: 24 }}
          style={{
            boxShadow: isActive
              ? `0 20px 50px rgba(0,0,0,0.9), 0 0 28px ${accent}55`
              : "0 14px 30px rgba(0,0,0,0.65)",
          }}
          className={`relative shrink-0 flex items-center justify-center overflow-hidden transition-colors duration-300 ${
            floating ? "rounded-full" : "rounded-2xl sm:rounded-3xl min-h-[188px] sm:min-h-[205px] w-full"
          } ${
            isActive
              ? "bg-[#0e0c18] text-white"
              : "bg-[#fbfaf5] text-[#111016] hover:bg-white"
          }`}
        >
          {/* Hand-drawn sketchy ink double-ring SVG frame */}
          <svg
            viewBox="0 0 200 200"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
            aria-hidden="true"
          >
            <path
              d={SKETCH_PATHS[0]}
              fill="none"
              stroke={isActive ? accent : "#12101a"}
              strokeWidth={isActive ? "3.2" : "3.4"}
              strokeLinecap="round"
              className="transition-colors duration-300"
            />
            <path
              d={SKETCH_PATHS[1]}
              fill="none"
              stroke={isActive ? "#ffffff" : "#12101a"}
              strokeOpacity={isActive ? 0.78 : 0.85}
              strokeWidth="1.9"
              strokeDasharray="16 5 28 4"
              strokeLinecap="round"
              className="transition-colors duration-300"
            />
          </svg>

          {/* Subtle Comic Halftone / Gradient Accent inside Active Answer State */}
          {isActive && (
            <div
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                background: `radial-gradient(circle at 30% 25%, ${accent}, transparent 68%)`,
              }}
            />
          )}

          {/* Question -> Answer Smooth Morph */}
          <div className="relative z-10 px-5 sm:px-6 py-5 text-center flex flex-col items-center justify-center h-full w-full">
            <AnimatePresence mode="wait">
              {!isActive ? (
                <motion.div
                  key="question"
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col items-center justify-center gap-1.5"
                >
                  <span
                    className="font-mono text-[9px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded-full text-white"
                    style={{ backgroundColor: accent }}
                  >
                    FAQ 0{index + 1}
                  </span>
                  <h4 className="font-round-bold text-[12px] xl:text-[13px] font-black uppercase leading-tight tracking-wide text-[#111016]">
                    {floating ? layout.shortLabel : faq.q}
                  </h4>
                  {floating && (
                    <p className="text-[9px] font-sans font-semibold text-neutral-600 line-clamp-2 leading-tight px-1">
                      {faq.q}
                    </p>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="answer"
                  initial={{ opacity: 0, scale: 0.9, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -4 }}
                  transition={{ duration: 0.22 }}
                  className="flex flex-col items-center justify-center gap-1.5 px-1"
                >
                  <span
                    className="text-[9px] font-mono font-black uppercase tracking-[0.18em]"
                    style={{ color: accent }}
                  >
                    {faq.q}
                  </span>
                  <p className="text-[11px] sm:text-xs font-sans font-semibold text-zinc-100 leading-relaxed sm:leading-snug px-1">
                    {faq.a}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

const RulesAndFaq = () => {
  const [activeFaq, setActiveFaq] = useState(null);
  const stageRef = useRef(null);

  // Subtle interactive pointer parallax for the 3 GTA V characters
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 20 });

  const trevorX = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);
  const trevorY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);
  const franklinX = useTransform(smoothX, [-0.5, 0.5], [-26, 26]);
  const franklinY = useTransform(smoothY, [-0.5, 0.5], [-14, 14]);
  const michaelX = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);
  const michaelY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);

  const handleStageMouseMove = (e) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleStageMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      id="rules"
      className="relative pt-24 pb-16 md:py-24 z-30 overflow-hidden bg-[#07060b]"
    >
      {/* Subtle Ambient Orange-Pink-Purple Atmospheric Glows on Black Backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[920px] h-[580px] rounded-full opacity-35 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(255,61,139,0.28) 0%, rgba(255,138,61,0.2) 38%, rgba(106,61,240,0.22) 70%, transparent 100%)",
          }}
        />
      </div>

      {/* Section Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 relative z-10 text-center mb-6 md:mb-10">
        <div className="inline-block mb-3">
          <span className="tag !rotate-0 mb-0 text-xs md:text-sm px-4 py-1.5 uppercase font-bold inline-flex items-center gap-2 bg-[#ffd23f] text-black shadow-[3px_3px_0px_#000]">
            <ShieldCheck className="w-4 h-4 text-[#e63946]" />
            HACK WITH MUMBAI 4.0 • HACK WITH INDIA
          </span>
        </div>
        <h2 className="d text-4xl sm:text-5xl md:text-7xl tracking-tight text-white drop-shadow-md">
          <small className="font-inter text-xs md:text-sm tracking-[0.3em] text-[#ff3d8b] mb-2 block font-bold uppercase">
            MISSION PROTOCOLS
          </small>
          SECTION <span className="g">FAQ</span>
        </h2>
        <p className="font-inter text-pink text-sm md:text-lg font-bold uppercase tracking-[0.14em] mt-2 max-w-xl mx-auto">
          EVERYTHING YOU NEED TO KNOW BEFORE KICKOFF
        </p>

        <div className="mt-4 flex justify-center">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider px-3.5 py-1 rounded-full bg-white/5 border border-white/15 text-zinc-300">
            <MousePointerClick className="w-3.5 h-3.5 text-[#ff8a3d]" />
            <span className="hidden lg:inline">Hover or tap any bubble</span>
            <span className="lg:hidden">Tap any bubble to reveal</span>
          </span>
        </div>
      </div>

      {/* Full-Screen Width Interactive 3-Character GTA V Comic FAQ Showcase (No Box Borders) */}
      <div className="w-full relative z-10">
        {/* DESKTOP INTERACTIVE COMIC STAGE (lg+, Full Viewport Width) */}
        <div
          ref={stageRef}
          onMouseMove={handleStageMouseMove}
          onMouseLeave={handleStageMouseLeave}
          className="hidden lg:block relative w-full h-[76vh] min-h-[640px] max-h-[820px] overflow-visible"
        >
          {/* Seamless Soft Dot Grid & Central Aura fading cleanly into black */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="absolute inset-0 opacity-35"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
                backgroundSize: "20px 20px",
                maskImage: "radial-gradient(ellipse at 50% 52%, black 35%, transparent 80%)",
                WebkitMaskImage: "radial-gradient(ellipse at 50% 52%, black 35%, transparent 80%)",
              }}
            />
            <div
              className="absolute left-1/2 bottom-[8%] -translate-x-1/2 w-[780px] h-[500px] rounded-full blur-3xl opacity-55"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,138,61,0.34) 0%, rgba(255,61,139,0.24) 45%, rgba(106,61,240,0.22) 75%, transparent 100%)",
              }}
            />
          </div>

          {/* Stylized Comic "FAQ's" Graphic Stamp (anchored at base of centerpiece) */}
          <motion.div
            initial={{ opacity: 0, rotate: -10, scale: 0.85 }}
            whileInView={{ opacity: 1, rotate: -4, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ type: "spring", stiffness: 200, damping: 16 }}
            className="pointer-events-none absolute bottom-[3.5%] left-1/2 -translate-x-1/2 z-30 select-none"
          >
            <div className="bg-[#0d0c14] border-3 border-white px-5 py-1.5 rounded-md shadow-[6px_6px_0px_#ff3d8b]">
              <span className="d text-3xl xl:text-4xl tracking-wider text-white">
                FAQ&apos;S
              </span>
            </div>
          </motion.div>

          {/* ── THREE GTA V CHARACTERS (Full-Screen Centered Trio with Parallax & Floating) ── */}
          {/* Left Flank: Trevor */}
          <motion.div
            initial={{ opacity: 0, x: -50, y: 24 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            style={{ x: trevorX, y: trevorY }}
            className="pointer-events-none absolute left-[25%] xl:left-[26.5%] bottom-0 w-[22%] max-w-[295px] z-10 select-none"
          >
            <motion.img
              src="/images/rules-trevor.png"
              alt="GTA character Trevor"
              draggable="false"
              animate={{ y: [0, -8, 0] }}
              transition={{
                duration: 4.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="w-full h-auto object-contain drop-shadow-[0_18px_36px_rgba(0,0,0,0.95)] brightness-105 contrast-105"
            />
          </motion.div>

          {/* Right Flank: Michael */}
          <motion.div
            initial={{ opacity: 0, x: 50, y: 24 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
            style={{ x: michaelX, y: michaelY }}
            className="pointer-events-none absolute right-[25%] xl:right-[26.5%] bottom-0 w-[21.5%] max-w-[285px] z-10 select-none"
          >
            <motion.img
              src="/images/rules-michael.png"
              alt="GTA character Michael"
              draggable="false"
              animate={{ y: [0, -9, 0] }}
              transition={{
                duration: 5.3,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.6,
              }}
              className="w-full h-auto object-contain drop-shadow-[0_18px_36px_rgba(0,0,0,0.95)] brightness-105 contrast-105"
            />
          </motion.div>

          {/* Central Focal Point: Franklin */}
          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.92 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.05 }}
            style={{ x: franklinX, y: franklinY }}
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-0 w-[25%] max-w-[330px] z-20 select-none"
          >
            <motion.img
              src="/images/rules-franklin.png"
              alt="GTA character Franklin centerpiece"
              draggable="false"
              animate={{ y: [0, -11, 0] }}
              transition={{
                duration: 4.4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.3,
              }}
              className="w-full h-auto object-contain drop-shadow-[0_0_32px_rgba(255,138,61,0.34)] brightness-105 contrast-105"
            />
          </motion.div>

          {/* ── 7 FLOATING HAND-DRAWN COMIC QUESTION BUBBLES ── */}
          {HACKATHON_DETAILS.faqs.map((faq, idx) => (
            <ComicFaqBubble
              key={faq.q}
              faq={faq}
              index={idx}
              layout={BUBBLE_LAYOUT[idx % BUBBLE_LAYOUT.length]}
              isActive={activeFaq === idx}
              onHoverStart={() => setActiveFaq(idx)}
              onHoverEnd={() =>
                setActiveFaq((prev) => (prev === idx ? null : prev))
              }
              onTapToggle={() =>
                setActiveFaq((prev) => (prev === idx ? null : idx))
              }
              floating
            />
          ))}
        </div>

        {/* MOBILE / TABLET RESPONSIVE COMIC STAGE (<lg, Seamless Borderless) */}
        <div className="lg:hidden px-4 sm:px-6 overflow-hidden">
          {/* Mobile Character Trio Focal Banner */}
          <div className="relative h-60 sm:h-72 flex items-end justify-center overflow-hidden mb-6">
            <div
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                background:
                  "radial-gradient(circle at 50% 60%, rgba(255,138,61,0.32) 0%, rgba(255,61,139,0.22) 45%, rgba(106,61,240,0.2) 80%, transparent 100%)",
              }}
            />
            <motion.img
              src="/images/rules-trevor.png"
              alt="Trevor"
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="w-24 xs:w-28 sm:w-36 h-auto object-contain -mr-3 sm:-mr-6 relative z-10"
            />
            <motion.img
              src="/images/rules-franklin.png"
              alt="Franklin"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="w-28 xs:w-32 sm:w-44 h-auto object-contain relative z-20 drop-shadow-[0_0_22px_rgba(255,138,61,0.35)]"
            />
            <motion.img
              src="/images/rules-michael.png"
              alt="Michael"
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="w-24 xs:w-28 sm:w-36 h-auto object-contain -ml-3 sm:-ml-6 relative z-10"
            />
            <div className="absolute top-3 left-3 bg-[#0d0c14] border-2 border-white px-2.5 py-0.5 rounded shadow-[3px_3px_0px_#ff3d8b] -rotate-3 z-30">
              <span className="d text-lg sm:text-xl text-white tracking-wider">
                FAQ&apos;S
              </span>
            </div>
          </div>

          {/* Mobile / Tablet Tap-to-Flip Hand-Drawn Comic Bubbles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {HACKATHON_DETAILS.faqs.map((faq, idx) => (
              <ComicFaqBubble
                key={faq.q}
                faq={faq}
                index={idx}
                layout={BUBBLE_LAYOUT[idx % BUBBLE_LAYOUT.length]}
                isActive={activeFaq === idx}
                onHoverStart={() => {}}
                onHoverEnd={() => {}}
                onTapToggle={() =>
                  setActiveFaq((prev) => (prev === idx ? null : idx))
                }
                floating={false}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default RulesAndFaq;
