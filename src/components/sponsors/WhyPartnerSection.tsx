import React, { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  Award,
  Code2,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Lightbulb,
  Network,
  Users,
  type LucideIcon,
} from "lucide-react";

interface PartnerPillar {
  number: string;
  shortNum: string;
  eyebrow: string;
  title: string;
  accent: string;
  bgGradient: string;
  icon: LucideIcon;
  description: string;
}

const PARTNER_PILLARS: PartnerPillar[] = [
  {
    number: "01",
    shortNum: "1",
    eyebrow: "BRAND EXPOSURE",
    title: "Brand Visibility & Recognition",
    accent: "#ffd23f",
    bgGradient:
      "linear-gradient(135deg, #161124 0%, #1c1528 52%, rgba(255,210,63,0.12) 100%)",
    icon: Eye,
    description:
      "Put your brand in front of a highly engaged audience of students, developers, and technology enthusiasts. Gain visibility through event promotions, digital campaigns, social media, website placements, event merchandise, banners, and on-ground branding.",
  },
  {
    number: "02",
    shortNum: "2",
    eyebrow: "TALENT PIPELINE",
    title: "Access to Emerging Talent",
    accent: "#05d9e8",
    bgGradient:
      "linear-gradient(135deg, #0d1522 0%, #111b2c 55%, rgba(5,217,232,0.13) 100%)",
    icon: Users,
    description:
      "Connect directly with passionate developers, designers, engineers, and aspiring entrepreneurs. Discover promising individuals, interact with potential interns and future employees, and build meaningful relationships with the next generation of industry professionals.",
  },
  {
    number: "03",
    shortNum: "3",
    eyebrow: "DEVELOPER ADOPTION",
    title: "Innovation & Technology Showcase",
    accent: "#ff3d8b",
    bgGradient:
      "linear-gradient(135deg, #180d1e 0%, #231028 55%, rgba(255,61,139,0.14) 100%)",
    icon: Code2,
    description:
      "Showcase your products, platforms, APIs, developer tools, and technological solutions to an audience that actively builds and experiments with technology. Give participants an opportunity to experience your offerings through real-world applications.",
  },
  {
    number: "04",
    shortNum: "4",
    eyebrow: "ECOSYSTEM NETWORK",
    title: "Industry Engagement & Networking",
    accent: "#e63946",
    bgGradient:
      "linear-gradient(135deg, #190d14 0%, #24111a 55%, rgba(230,57,70,0.16) 100%)",
    icon: Network,
    description:
      "Interact with students, mentors, judges, faculty members, fellow industry professionals, and innovators. Build valuable connections, exchange ideas, and establish relationships with a growing technology community.",
  },
  {
    number: "05",
    shortNum: "5",
    eyebrow: "APPLIED CHALLENGES",
    title: "Real-World Problem Solving",
    accent: "#fff9cb",
    bgGradient:
      "linear-gradient(135deg, #14131d 0%, #1d1b28 55%, rgba(255,249,203,0.11) 100%)",
    icon: Lightbulb,
    description:
      "Introduce industry-relevant challenges and problem statements for participants to solve. Collaborate with young innovators to explore fresh perspectives, creative approaches, and potential solutions to real-world problems.",
  },
  {
    number: "06",
    shortNum: "6",
    eyebrow: "LASTING MOVEMENT",
    title: "Community & Ecosystem Building",
    accent: "#19b5a5",
    bgGradient:
      "linear-gradient(135deg, #0c1718 0%, #102022 55%, rgba(25,181,165,0.14) 100%)",
    icon: Globe,
    description:
      "Become part of a movement that encourages technical education, collaboration, entrepreneurship, and innovation. Your partnership will directly contribute to empowering young developers and strengthening India's technology ecosystem.",
  },
];

interface StackedPillarCardProps {
  pillar: PartnerPillar;
  index: number;
  total: number;
  stackProgress: MotionValue<number>;
  reducedMotion: boolean;
}

const StackedPillarCard: React.FC<StackedPillarCardProps> = ({
  pillar,
  index,
  total,
  stackProgress,
  reducedMotion,
}) => {
  const Icon = pillar.icon;
  const isLast = index === total - 1;

  // Compute progress checkpoints where this card enters full view and then subtly recedes under subsequent cards
  const step = 1 / Math.max(1, total - 1);
  const focusPoint = index * step;
  const enterStart = Math.max(0, focusPoint - step * 0.85);
  const recessEnd = Math.min(1, focusPoint + step * 1.6);

  const initialTilt = index % 2 === 0 ? -1.4 : 1.4;
  const recessTilt = index % 2 === 0 ? -1.1 : 1.1;
  const targetScale = 0.91 + index * 0.014;

  const rotate = useTransform(
    stackProgress,
    isLast ? [enterStart, focusPoint] : [enterStart, focusPoint, recessEnd],
    isLast ? [initialTilt, 0] : [initialTilt, 0, recessTilt]
  );

  const scale = useTransform(
    stackProgress,
    isLast ? [enterStart, focusPoint] : [enterStart, focusPoint, recessEnd],
    isLast ? [0.97, 1] : [0.97, 1, targetScale]
  );

  const opacity = useTransform(
    stackProgress,
    isLast ? [enterStart, focusPoint] : [enterStart, focusPoint, recessEnd],
    isLast ? [0.78, 1] : [0.78, 1, 0.72]
  );

  return (
    <div
      className={isLast ? "pb-2" : "pb-10 sm:pb-14 md:pb-16"}
      style={{
        position: "sticky",
        top: `calc(5rem + ${index * 12}px)`,
        zIndex: index + 1,
      }}
    >
      <motion.article
        style={
          reducedMotion
            ? { backgroundColor: "#0d0b17", backgroundImage: pillar.bgGradient }
            : {
                rotate,
                scale,
                opacity,
                backgroundColor: "#0d0b17",
                backgroundImage: pillar.bgGradient,
              }
        }
        className="relative rounded-2xl sm:rounded-3xl border border-white/15 p-6 sm:p-9 md:p-11 shadow-[0_24px_60px_rgba(0,0,0,0.75),0_0_0_1px_rgba(255,255,255,0.05)] overflow-hidden will-change-[transform,opacity]"
      >
        {/* Top Accent Glow Hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-85"
          style={{
            background: `linear-gradient(90deg, transparent, ${pillar.accent}, transparent)`,
          }}
        />

        {/* Ambient Corner Radial Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -bottom-16 w-64 h-64 rounded-full opacity-25 blur-2xl"
          style={{ backgroundColor: pillar.accent }}
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-stretch justify-between gap-6 md:gap-8 min-h-[220px] sm:min-h-[250px] md:min-h-[280px]">
          {/* Left Content Column: Pillar Badge + Headline + Description */}
          <div className="flex-1 flex flex-col justify-between gap-6 max-w-2xl">
            <div className="flex items-center gap-3 flex-wrap">
              <div
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center border border-white/15 bg-black/35 shrink-0"
                style={{ color: pillar.accent }}
              >
                <Icon className="w-5 h-5" />
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <span
                  className="font-mono text-[10px] sm:text-xs font-black uppercase tracking-[0.24em]"
                  style={{ color: pillar.accent }}
                >
                  PILLAR {pillar.number}
                </span>
                <span className="text-zinc-600 text-xs">•</span>
                <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                  {pillar.eyebrow}
                </span>
              </div>
            </div>

            <div className="space-y-3 sm:space-y-4">
              <h3 className="font-anton text-2xl sm:text-4xl md:text-[42px] tracking-wide uppercase text-white leading-[1.02]">
                {pillar.number}. {pillar.title}
              </h3>

              <p className="font-inter text-xs sm:text-sm md:text-base text-zinc-300 leading-relaxed max-w-xl">
                {pillar.description}
              </p>
            </div>
          </div>

          {/* Right Oversized Architectural Pillar Numeral */}
          <div
            aria-hidden="true"
            className="hidden sm:flex items-end md:items-center justify-end shrink-0 select-none pl-2"
          >
            <span
              className="font-anton text-[120px] md:text-[175px] lg:text-[210px] leading-[0.8] tracking-tighter"
              style={{
                color: pillar.accent,
                textShadow: "0 12px 40px rgba(0,0,0,0.45)",
                opacity: 0.9,
              }}
            >
              {pillar.shortNum}
            </span>
          </div>

          {/* Mobile Compact Numeral Badge */}
          <div
            aria-hidden="true"
            className="sm:hidden absolute right-4 top-4 font-anton text-5xl leading-none opacity-25 select-none pointer-events-none"
            style={{ color: pillar.accent }}
          >
            {pillar.number}
          </div>
        </div>
      </motion.article>
    </div>
  );
};

export const WhyPartnerSection: React.FC = () => {
  const headerRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  // Header scroll-driven storytelling reveal
  const { scrollYProgress: headerScroll } = useScroll({
    target: headerRef,
    offset: ["start 90%", "start 42%"],
  });
  const headerProgress = useSpring(headerScroll, {
    stiffness: 150,
    damping: 26,
    mass: 0.35,
  });

  const headingOpacity = useTransform(headerProgress, [0, 0.75], [0.18, 1]);
  const headingY = useTransform(headerProgress, [0, 0.75], [22, 0]);
  const subOpacity = useTransform(headerProgress, [0.2, 1], [0.15, 1]);
  const subY = useTransform(headerProgress, [0.2, 1], [14, 0]);

  // Stacking deck scroll driver across the 6 pillars
  const { scrollYProgress: deckScroll } = useScroll({
    target: stackRef,
    offset: ["start 65%", "end 88%"],
  });
  const stackProgress = useSpring(deckScroll, {
    stiffness: 140,
    damping: 28,
    mass: 0.4,
  });

  return (
    <section
      id="why-partner"
      className="relative py-20 sm:py-28 px-4 sm:px-6 md:px-12 border-t border-white/10 bg-[#07060f]"
    >
      <div className="max-w-5xl mx-auto">
        {/* Scroll-Animated Section Header + Preserved Brochure Button */}
        <div
          ref={headerRef}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16"
        >
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { opacity: headingOpacity, y: headingY }
            }
            className="max-w-2xl will-change-[transform,opacity]"
          >
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#ff3d8b] mb-3">
              <Award className="w-3.5 h-3.5" />
              STRATEGIC PARTNERSHIP PILLARS
            </span>

            <h2 className="d text-4xl sm:text-5xl md:text-7xl text-white leading-[0.94]">
              <span className="text-zinc-400">WHY PARTNER</span>{" "}
              <span className="g">WITH US?</span>
            </h2>

            <motion.p
              style={
                prefersReducedMotion
                  ? undefined
                  : { opacity: subOpacity, y: subY }
              }
              className="font-inter text-xs sm:text-sm md:text-base text-zinc-400 mt-4 leading-relaxed max-w-xl"
            >
              Six core reasons forward-thinking engineering teams, developer
              platforms, and brands partner with HackWithMumbai 4.0.
            </motion.p>
          </motion.div>

          <motion.a
            style={
              prefersReducedMotion
                ? undefined
                : { opacity: subOpacity, y: subY }
            }
            href="/readme/HWI%20BROCHERS%20.pdf#page=12"
            target="_blank"
            rel="noopener noreferrer"
            className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-[#ffd23f]/15 border border-white/15 hover:border-[#ffd23f] text-[#fff9cb] font-mono text-xs font-bold uppercase tracking-wider transition-colors shrink-0"
          >
            <FileText className="w-4 h-4 text-[#ffd23f]" />
            <span>View Official Brochure (PDF)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </motion.a>
        </div>

        {/* Sticky Stacking Overlapping Pillar Cards */}
        <div ref={stackRef} className="relative">
          {PARTNER_PILLARS.map((pillar, index) => (
            <StackedPillarCard
              key={pillar.number}
              pillar={pillar}
              index={index}
              total={PARTNER_PILLARS.length}
              stackProgress={stackProgress}
              reducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyPartnerSection;
