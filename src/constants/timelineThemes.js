export const POSTER_THEMES = [
  // PHASE 01 — 09:30 (Right side): Dark distressed poster with warm neon-red highlights
  {
    bg: "#131016",
    paperTint:
      "radial-gradient(circle at 80% 15%, rgba(230,57,70,0.22) 0%, transparent 58%), linear-gradient(155deg, #1a151c 0%, #0e0c11 100%)",
    ink: "#f5efe0",
    mutedInk: "#cbbba6",
    accent: "#e63946",
    accentText: "#ffffff",
    badgeBg: "#e63946",
    badgeInk: "#fff9cb",
    borderColor: "rgba(230, 57, 70, 0.42)",
    rotate: "1.6deg",
    clipPath: "polygon(0.5% 0%, 99% 0.8%, 100% 98.5%, 97% 100%, 1.2% 99.2%, 0% 2.5%)",
    impactPos: "top-right",
    tapePos: "top-left",
    heavyDistress: false,
    isFinale: false,
  },
  // PHASE 02 — 10:00 (Opposite/left side): Faded cream/yellow vintage poster with dark typography & red accents
  {
    bg: "#ead9aa",
    paperTint:
      "radial-gradient(circle at 18% 20%, rgba(255,248,220,0.45) 0%, transparent 60%), linear-gradient(165deg, #efe0b6 0%, #d8c188 100%)",
    ink: "#151214",
    mutedInk: "#362d2a",
    accent: "#c82333",
    accentText: "#fff7df",
    badgeBg: "#151214",
    badgeInk: "#f4e5bc",
    borderColor: "rgba(21, 18, 20, 0.35)",
    rotate: "-1.9deg",
    clipPath: "polygon(0% 1%, 98.5% 0%, 99.5% 97.5%, 98% 100%, 0.8% 99%, 0% 96%)",
    impactPos: "top-left",
    tapePos: "top-right",
    heavyDistress: false,
    isFinale: false,
  },
  // PHASE 03 — 10:30: Dark poster with hot pink & sunset-orange highlights
  {
    bg: "#160f1c",
    paperTint:
      "radial-gradient(circle at 85% 80%, rgba(255,123,41,0.22) 0%, transparent 55%), radial-gradient(circle at 15% 15%, rgba(255,46,136,0.24) 0%, transparent 55%), linear-gradient(150deg, #1b1122 0%, #0e0a13 100%)",
    ink: "#fff5e4",
    mutedInk: "#d7c3cf",
    accent: "#ff2e88",
    secondaryAccent: "#ff7b29",
    accentText: "#ffffff",
    badgeBg: "#ff7b29",
    badgeInk: "#0c0910",
    borderColor: "rgba(255, 46, 136, 0.42)",
    rotate: "0.9deg",
    clipPath: "polygon(1% 0.5%, 100% 0%, 99.2% 99%, 2% 100%, 0% 97%, 0.4% 4%)",
    impactPos: "top-center",
    tapePos: "bottom-right",
    heavyDistress: false,
    isFinale: false,
  },
  // PHASE 04 — 13:00: More distressed, worn-out poster pasted onto the wall
  {
    bg: "#26211c",
    paperTint:
      "radial-gradient(circle at 75% 85%, rgba(16,12,10,0.65) 0%, transparent 50%), radial-gradient(circle at 12% 10%, rgba(214,193,154,0.18) 0%, transparent 45%), linear-gradient(170deg, #2d2620 0%, #1b1714 100%)",
    ink: "#efe3ca",
    mutedInk: "#bfb097",
    accent: "#29d4d8",
    accentText: "#0a0c0e",
    badgeBg: "#d6c19a",
    badgeInk: "#171411",
    borderColor: "rgba(214, 193, 154, 0.34)",
    rotate: "-2.1deg",
    clipPath:
      "polygon(0% 1.5%, 94% 0%, 100% 6%, 98.8% 99%, 4% 100%, 0% 95%, 1.2% 48%)",
    impactPos: "top-left",
    tapePos: "top-right",
    heavyDistress: true,
    isFinale: false,
  },
  // PHASE 05 — 15:00: High-tension dark crimson poster (stronger debris & shake)
  {
    bg: "#170b0f",
    paperTint:
      "radial-gradient(circle at 50% 25%, rgba(230,57,70,0.3) 0%, transparent 62%), linear-gradient(160deg, #220e14 0%, #0d0709 100%)",
    ink: "#fff4e6",
    mutedInk: "#dfb8be",
    accent: "#ff2a4b",
    secondaryAccent: "#ffd23f",
    accentText: "#ffffff",
    badgeBg: "#ff2a4b",
    badgeInk: "#ffffff",
    borderColor: "rgba(255, 42, 75, 0.55)",
    rotate: "1.8deg",
    clipPath: "polygon(0.6% 0%, 99.4% 1.2%, 100% 97.5%, 96% 100%, 0.5% 98.8%, 0% 3%)",
    impactPos: "top-right",
    tapePos: "bottom-left",
    heavyDistress: true,
    isFinale: false,
  },
  // PHASE 06 — 16:00: Grand Finale — strongest Vice City neon & iconic typography
  {
    bg: "#140b1d",
    paperTint:
      "radial-gradient(circle at 20% 18%, rgba(255,46,136,0.3) 0%, transparent 55%), radial-gradient(circle at 82% 82%, rgba(41,212,216,0.22) 0%, transparent 55%), linear-gradient(148deg, #1d0e2a 0%, #0b0712 100%)",
    ink: "#fff8df",
    mutedInk: "#e5cde0",
    accent: "#ffd23f",
    secondaryAccent: "#ff2e88",
    accentText: "#0b0712",
    badgeBg: "#ffd23f",
    badgeInk: "#0b0712",
    borderColor: "rgba(255, 210, 63, 0.6)",
    rotate: "-0.6deg",
    clipPath: "polygon(0.4% 0.4%, 99.6% 0%, 100% 99.2%, 98% 100%, 0% 99.4%, 0.4% 2%)",
    impactPos: "top-center",
    tapePos: "top-left",
    heavyDistress: false,
    isFinale: true,
  },
];

export const getPosterAccent = (index) =>
  POSTER_THEMES[index]?.accent || "#ff3d8b";
