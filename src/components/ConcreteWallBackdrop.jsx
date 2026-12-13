/**
 * Continuous dark, weathered Miami concrete wall backdrop.
 * Renders plaster imperfections, hairline cracks, water stains,
 * subtle pink/purple/cyan neon wall bounce, and fine analog film grain.
 */
const ConcreteWallBackdrop = ({ finaleGlow = 0 }) => {
  return (
    <div className="absolute inset-0 pointer-events-none select-none overflow-hidden bg-[#0c0b10]">
      {/* Base concrete plaster tonal gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 85% 75% at 50% 45%, #1d1a22 0%, #131218 52%, #08070b 100%)",
        }}
      />

      {/* Concrete expansion joints & weathered wall panels */}
      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(0,0,0,0.65) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0,0,0,0.55) 1px, transparent 1px),
            linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px)
          `,
          backgroundSize: "340px 260px, 340px 260px, 340px 260px",
          backgroundPosition: "0 0, 0 0, 1px 1px",
        }}
      />

      {/* Plaster mottling, water stains & urban grime patches */}
      <div
        className="absolute inset-0 opacity-65 mix-blend-multiply"
        style={{
          backgroundImage: `
            radial-gradient(circle at 18% 22%, rgba(0,0,0,0.65) 0%, transparent 34%),
            radial-gradient(circle at 82% 18%, rgba(0,0,0,0.58) 0%, transparent 30%),
            radial-gradient(circle at 48% 72%, rgba(0,0,0,0.72) 0%, transparent 38%),
            radial-gradient(circle at 12% 84%, rgba(28,22,20,0.7) 0%, transparent 28%),
            radial-gradient(circle at 88% 78%, rgba(20,16,26,0.75) 0%, transparent 32%)
          `,
        }}
      />

      {/* Subtle Vice City neon alley bounce (pink/purple left-top, sunset-red right, muted cyan accent) */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 45% 40% at 8% 15%, rgba(255, 46, 136, ${0.14 + finaleGlow * 0.08}) 0%, transparent 70%),
            radial-gradient(ellipse 40% 38% at 92% 24%, rgba(230, 57, 70, ${0.13 + finaleGlow * 0.08}) 0%, transparent 70%),
            radial-gradient(ellipse 50% 42% at 52% 82%, rgba(106, 61, 240, ${0.14 + finaleGlow * 0.14}) 0%, transparent 72%),
            radial-gradient(ellipse 35% 32% at 82% 86%, rgba(25, 181, 165, ${0.07 + finaleGlow * 0.08}) 0%, transparent 70%)
          `,
        }}
      />

      {/* Structural wall scratches & hairline cracks SVG */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.26]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <g stroke="#000000" strokeWidth="1.4" fill="none" strokeLinecap="round">
          <path d="M95 110 L132 145 L126 178 L164 210 L158 240" />
          <path d="M132 145 L154 152" strokeWidth="0.8" />
          <path d="M1285 95 L1250 138 L1262 175 L1234 216" />
          <path d="M1250 138 L1222 148" strokeWidth="0.8" />
          <path d="M680 42 L702 86 L690 120 L718 158" />
          <path d="M210 660 L248 692 L240 735 L278 765" />
          <path d="M1180 610 L1212 652 L1196 690 L1228 730" />
          <path d="M480 820 L515 790 L555 804 L592 778" />
        </g>
        <g stroke="rgba(255,255,255,0.06)" strokeWidth="0.7" fill="none">
          <path d="M96 111 L133 146 L127 179 L165 211" />
          <path d="M1286 96 L1251 139 L1263 176" />
        </g>
      </svg>

      {/* Fine plaster concrete grain + analog film grain */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.14] mix-blend-overlay" aria-hidden="true">
        <filter id="concrete-plaster-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.72"
            numOctaves="4"
            seed="17"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#concrete-plaster-grain)" />
      </svg>

      {/* Atmospheric smoke / street haze drifting across lower concrete */}
      <div
        className="absolute inset-x-0 bottom-0 h-[45%] opacity-35"
        style={{
          background:
            "linear-gradient(to top, rgba(6,5,10,0.92) 0%, rgba(18,14,26,0.45) 45%, transparent 100%)",
        }}
      />

      {/* Deep cinematic perimeter vignette */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow: "inset 0 0 150px 42px rgba(0, 0, 0, 0.88)",
        }}
      />
    </div>
  );
};

export default ConcreteWallBackdrop;
