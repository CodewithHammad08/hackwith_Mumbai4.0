import React, { useMemo, useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Sparkles } from "lucide-react";

interface TextSegment {
  text: string;
  highlightClass?: string;
  isGradientWord?: boolean;
}

interface ScrollWordProps {
  word: string;
  progress: MotionValue<number>;
  start: number;
  end: number;
  highlightClass?: string;
  isGradientWord?: boolean;
  isHighlight?: boolean;
  reducedMotion: boolean;
}

const ScrollSweepWord: React.FC<ScrollWordProps> = ({
  word,
  progress,
  start,
  end,
  highlightClass,
  isGradientWord = false,
  isHighlight = false,
  reducedMotion,
}) => {
  const safeEnd = Math.min(1, Math.max(start + 0.05, end));
  const mid = start + (safeEnd - start) * 0.65;

  const opacity = useTransform(progress, [start, safeEnd], [0.1, 1]);
  const y = useTransform(progress, [start, safeEnd], [14, 0]);
  const blurPx = useTransform(progress, [start, safeEnd], [8, 0]);
  const scale = useTransform(
    progress,
    isHighlight ? [start, mid, safeEnd] : [start, safeEnd],
    isHighlight ? [0.94, 1.03, 1] : [0.95, 1]
  );
  const filter = useMotionTemplate`blur(${blurPx}px)`;

  if (reducedMotion) {
    if (isGradientWord) {
      return <span className="g">{word}</span>;
    }
    return highlightClass ? (
      <strong className={highlightClass}>{word}</strong>
    ) : (
      <>{word}</>
    );
  }

  return (
    <motion.span
      style={{ opacity, y, scale, filter }}
      className="inline-block will-change-[transform,opacity,filter]"
    >
      {isGradientWord ? (
        <span className="g">{word}</span>
      ) : highlightClass ? (
        <strong className={highlightClass}>{word}</strong>
      ) : (
        word
      )}
    </motion.span>
  );
};

interface ScrollSegmentLineProps {
  segments: TextSegment[];
  progress: MotionValue<number>;
  rangeStart: number;
  rangeEnd: number;
  reducedMotion: boolean;
}

const ScrollSegmentText: React.FC<ScrollSegmentLineProps> = ({
  segments,
  progress,
  rangeStart,
  rangeEnd,
  reducedMotion,
}) => {
  const tokens = useMemo(() => {
    const out: Array<{
      word: string;
      highlightClass?: string;
      isGradientWord?: boolean;
      isHighlight: boolean;
    }> = [];

    segments.forEach((seg) => {
      const words = seg.text.trim().split(/\s+/).filter(Boolean);
      words.forEach((word) => {
        out.push({
          word,
          highlightClass: seg.highlightClass,
          isGradientWord: seg.isGradientWord,
          isHighlight: Boolean(seg.highlightClass || seg.isGradientWord),
        });
      });
    });
    return out;
  }, [segments]);

  const total = Math.max(1, tokens.length);
  const span = rangeEnd - rangeStart;
  const wordWindow = Math.min(span * 0.48, 0.16);
  const stepSpan = Math.max(0, span - wordWindow);

  return (
    <>
      {tokens.map((tok, idx) => {
        const start =
          total === 1
            ? rangeStart
            : rangeStart + (idx / Math.max(1, total - 1)) * stepSpan;
        const end = start + wordWindow;

        return (
          <React.Fragment key={`${tok.word}-${idx}`}>
            <ScrollSweepWord
              word={tok.word}
              progress={progress}
              start={start}
              end={end}
              highlightClass={tok.highlightClass}
              isGradientWord={tok.isGradientWord}
              isHighlight={tok.isHighlight}
              reducedMotion={reducedMotion}
            />
            {idx < tokens.length - 1 ? " " : ""}
          </React.Fragment>
        );
      })}
    </>
  );
};

const HEADLINE_LINE_1: TextSegment[] = [
  { text: "BE A PART OF" },
  { text: "INNOVATION.", isGradientWord: true },
];

const HEADLINE_LINE_2: TextSegment[] = [{ text: "INVEST IN THE FUTURE." }];

const PARAGRAPH_1: TextSegment[] = [
  { text: "HackWithMumbai 4.0", highlightClass: "text-white font-bold" },
  {
    text: "is more than a 36-hour national-level hackathon — it is a platform where innovation meets opportunity, technology meets creativity, and emerging talent meets industry leaders.",
  },
];

const PARAGRAPH_2: TextSegment[] = [
  { text: "Organised by" },
  {
    text: "HackWithIndia – BVUDET Student Chapter",
    highlightClass: "text-[#fff9cb] font-bold",
  },
  {
    text: "at Bharati Vidyapeeth (Deemed to be University), Navi Mumbai, HackWithMumbai 4.0 aims to bring together",
  },
  {
    text: "500+ participants, 100+ teams, developers, designers, innovators, and problem-solvers",
    highlightClass: "text-[#ffd23f] font-bold",
  },
  { text: "from across the country." },
];

const PARAGRAPH_3: TextSegment[] = [
  {
    text: "By partnering with us, your organisation gets the opportunity to connect with the next generation of technology professionals, showcase its solutions, strengthen its brand presence, and become an active contributor to India's growing innovation ecosystem.",
  },
];

export const WhySponsorIntroSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 88%", "start 12%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.35,
  });

  // Top badge (WHY SPONSOR US?) — blur + scale + fade + translateY reveal
  const badgeOpacity = useTransform(smoothProgress, [0, 0.22], [0.05, 1]);
  const badgeY = useTransform(smoothProgress, [0, 0.22], [18, 0]);
  const badgeScale = useTransform(smoothProgress, [0, 0.22], [0.93, 1]);
  const badgeBlurPx = useTransform(smoothProgress, [0, 0.22], [8, 0]);
  const badgeFilter = useMotionTemplate`blur(${badgeBlurPx}px)`;

  return (
    <section
      id="why-sponsor-intro"
      ref={sectionRef}
      className="relative py-24 sm:py-28 px-4 sm:px-6 md:px-12 border-t border-white/10 bg-[#090713] overflow-hidden"
    >
      <img
        src="/images/sponsor-intro-bg.avif"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-60 select-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#07060f]/82 via-[#090713]/55 to-[#07060f]/88"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(9,7,19,0.58)_0%,rgba(9,7,19,0.28)_55%,rgba(7,6,15,0.8)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-full max-w-[820px] h-[380px] bg-[radial-gradient(ellipse_at_center,rgba(255,210,63,0.12)_0%,rgba(230,57,70,0.08)_45%,transparent_72%)]"
      />

      <div className="max-w-5xl mx-auto relative z-10 text-center">
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : {
                  opacity: badgeOpacity,
                  y: badgeY,
                  scale: badgeScale,
                  filter: badgeFilter,
                }
          }
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded bg-[#ffd23f] text-black border-2 border-black shadow-[3px_3px_0px_#e63946] mb-5 will-change-[transform,opacity,filter]"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#e63946]" />
          <span className="font-mono text-[11px] font-black uppercase tracking-[0.22em]">
            WHY SPONSOR US?
          </span>
        </motion.div>

        <h1 className="d text-4xl sm:text-6xl md:text-7xl tracking-tight text-white leading-[0.95]">
          <ScrollSegmentText
            segments={HEADLINE_LINE_1}
            progress={smoothProgress}
            rangeStart={0.06}
            rangeEnd={0.28}
            reducedMotion={prefersReducedMotion}
          />
          <br />
          <ScrollSegmentText
            segments={HEADLINE_LINE_2}
            progress={smoothProgress}
            rangeStart={0.2}
            rangeEnd={0.42}
            reducedMotion={prefersReducedMotion}
          />
        </h1>

        <div className="max-w-3xl mx-auto mt-8 space-y-5 text-sm sm:text-base md:text-lg text-zinc-300 font-inter leading-relaxed">
          <p>
            <ScrollSegmentText
              segments={PARAGRAPH_1}
              progress={smoothProgress}
              rangeStart={0.28}
              rangeEnd={0.58}
              reducedMotion={prefersReducedMotion}
            />
          </p>
          <p>
            <ScrollSegmentText
              segments={PARAGRAPH_2}
              progress={smoothProgress}
              rangeStart={0.48}
              rangeEnd={0.8}
              reducedMotion={prefersReducedMotion}
            />
          </p>
          <p>
            <ScrollSegmentText
              segments={PARAGRAPH_3}
              progress={smoothProgress}
              rangeStart={0.68}
              rangeEnd={0.96}
              reducedMotion={prefersReducedMotion}
            />
          </p>
        </div>
      </div>
    </section>
  );
};

export default WhySponsorIntroSection;
