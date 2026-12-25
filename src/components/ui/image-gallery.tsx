"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Trophy,
  X,
  Grid2X2,
  Rows3,
  Volume2,
  VolumeX,
  Sparkles,
  Calendar,
  MapPin,
  Clock,
  Mic,
  Code2,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export interface PastEventStat {
  label: string;
  value: string;
  desc: string;
}

export interface PastEventSpeaker {
  name: string;
  role: string;
  company?: string;
}

export interface PastEventWinner {
  place: string;
  team: string;
  project: string;
  prize: string;
}

export interface PastEventProject {
  name: string;
  creator?: string;
  description: string;
  tag?: string;
}

export interface PastEventItem {
  id: string;
  code?: string;
  folderName: string;
  edition: string;
  title: string;
  subtitle: string;
  badge: string;
  date: string;
  duration?: string;
  theme?: string;
  venue: string;
  tagline: string;
  description: string;
  stats: PastEventStat[];
  highlights: string[];
  speakers?: PastEventSpeaker[];
  winners?: PastEventWinner[];
  featuredProjects?: PastEventProject[];
  tags: string[];
  themeColor: string;
  image: string;
  gallery: string[];
  galleryCount: number;
}

export type PaletteName = "OBSIDIAN" | "CRIMSON" | "VIOLET" | "GOLD" | "MIDNIGHT";

export interface VektorLabGalleryProps {
  events: PastEventItem[];
  brandName?: string;
  studioCode?: string;
  copyrightText?: string;
  initialPalette?: PaletteName;
  onOpenRegister?: (tier?: string) => void;
  className?: string;
}

const PALETTES: ReadonlyArray<{
  name: PaletteName;
  rgb: readonly [number, number, number];
}> = [
  { name: "OBSIDIAN", rgb: [0.045, 0.042, 0.075] },
  { name: "CRIMSON", rgb: [0.095, 0.042, 0.062] },
  { name: "VIOLET", rgb: [0.062, 0.048, 0.095] },
  { name: "GOLD", rgb: [0.082, 0.068, 0.042] },
  { name: "MIDNIGHT", rgb: [0.042, 0.058, 0.092] },
];

const COPIES = 3;
const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function randomCode(): string {
  const len1 = 3 + Math.floor(Math.random() * 2);
  const len2 = 4 + Math.floor(Math.random() * 3);
  let out = "";
  for (let i = 0; i < len1; i++) {
    out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
  }
  out += " ";
  for (let i = 0; i < len2; i++) {
    out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
  }
  return out;
}

function wrapX(val: number, span: number): number {
  let r = ((val % span) + span) % span;
  if (r > span * 0.5) r -= span;
  return r;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function getLayoutMetrics(W: number) {
  const cardW = W < 640 ? 0.52 : W < 1024 ? 0.28 : 0.195;
  const gap = W < 640 ? 0.025 : 0.008;
  return { cardW, pitch: cardW + gap };
}

interface GridRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function getGridRect(expIdx: number, count: number, W: number, H: number): GridRect {
  const cols = W < 640 ? 2 : W < 1024 ? 3 : Math.min(4, Math.max(2, Math.ceil(count / 2)));
  const rows = Math.ceil(count / cols);
  const row = Math.floor(expIdx / cols);
  const col = expIdx % cols;
  const itemsInThisRow = row === rows - 1 ? count - row * cols : cols;

  const maxGridW = W < 640 ? 0.88 * W : 0.78 * W;
  const maxGridH = 0.52 * H;
  const gapX = Math.max(12, 0.018 * W);
  const gapY = Math.max(12, 0.022 * H);

  let gw = (maxGridW - (cols - 1) * gapX) / cols;
  let gh = gw / 0.82;
  if (rows * gh + (rows - 1) * gapY > maxGridH) {
    gh = (maxGridH - (rows - 1) * gapY) / rows;
    gw = gh * 0.82;
  }

  const rowWidth = itemsInThisRow * gw + (itemsInThisRow - 1) * gapX;
  const startX = 0.5 * W - rowWidth / 2 + gw / 2;
  const totalH = rows * gh + (rows - 1) * gapY;
  const startY = 0.46 * H - totalH / 2 + gh / 2;

  return {
    x: startX + col * (gw + gapX),
    y: startY + row * (gh + gapY),
    w: gw,
    h: gh,
  };
}

function cardPt(
  xNorm: number,
  u: number,
  v: number,
  scale: number,
  gridProg: number,
  gr: GridRect,
  cardWRatio: number,
  W: number,
  H: number
): { x: number; y: number } {
  const isMobile = W < 760;
  const topBase = isMobile ? 0.2 : 0.175;
  const botBase = isMobile ? 0.62 : 0.65;
  const distMul = isMobile ? 1.35 : 1.0;

  const cardW = cardWRatio * W;
  const cx = (0.5 + xNorm) * W;
  const sx = cx + (u - 0.5) * cardW * scale;
  const dxn = (sx - 0.5 * W) / W;

  const topY = H * (topBase - 0.03 * smoothstep(0.28, 0.46, Math.abs(dxn) * distMul));
  const botY = H * (botBase - 0.125 * smoothstep(0.12, 0.4, Math.abs(xNorm) * distMul));

  const cy = 0.5 * (topY + botY);
  const cardH = (botY - topY) * scale;
  const sy = cy + (0.5 - v) * cardH;

  const gx = gr.x + (u - 0.5) * gr.w * scale;
  const gy = gr.y + (0.5 - v) * gr.h * scale;

  return {
    x: sx + (gx - sx) * gridProg,
    y: sy + (gy - sy) * gridProg,
  };
}

const BG_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const BG_FRAGMENT_SHADER = `
  uniform vec3 uBase;
  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    float dist = clamp(length(vUv - 0.5) * 2.0, 0.0, 1.0);
    vec3 col = uBase * (1.0 + 0.35 * (1.0 - dist));
    float grain = (hash12(gl_FragCoord.xy) - 0.5) * 0.012;
    col += grain;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const CARD_VERTEX_SHADER = `
  uniform float uX;
  uniform vec2 uRes;
  uniform float uS;
  uniform float uGrid;
  uniform vec4 uGR;
  uniform float uCardW;
  uniform float uTopBase;
  uniform float uBotBase;
  uniform float uDistMul;

  varying vec2 vUv;
  varying vec2 vSize;

  void main() {
    float cardW = uCardW * uRes.x;
    float cx = (0.5 + uX) * uRes.x;
    float sx = cx + (uv.x - 0.5) * cardW * uS;
    float dxn = (sx - 0.5 * uRes.x) / uRes.x;

    float topY = uRes.y * (uTopBase - 0.03 * smoothstep(0.28, 0.46, abs(dxn) * uDistMul));
    float botY = uRes.y * (uBotBase - 0.125 * smoothstep(0.12, 0.40, abs(uX) * uDistMul));

    float cy = 0.5 * (topY + botY);
    float cardH = (botY - topY) * uS;
    float sy = cy + (0.5 - uv.y) * cardH;

    float gx = uGR.x + (uv.x - 0.5) * uGR.z * uS;
    float gy = uGR.y + (0.5 - uv.y) * uGR.w * uS;

    float px = mix(sx, gx, uGrid);
    float py = mix(sy, gy, uGrid);

    vUv = uv;
    vSize = vec2(
      mix(cardW, uGR.z, uGrid) * uS,
      mix(botY - topY, uGR.w, uGrid) * uS
    );

    float ndcX = (px / uRes.x) * 2.0 - 1.0;
    float ndcY = 1.0 - (py / uRes.y) * 2.0;
    gl_Position = vec4(ndcX, ndcY, 0.0, 1.0);
  }
`;

const CARD_FRAGMENT_SHADER = `
  uniform sampler2D uTex;
  uniform float uLoaded;
  uniform float uImgAspect;
  uniform float uRev;
  uniform float uSeed;
  uniform float uHover;
  uniform float uAlpha;

  varying vec2 vUv;
  varying vec2 vSize;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  vec2 coverUv(vec2 uv, float cardAsp, float imgAsp) {
    if (imgAsp <= 0.0) return uv;
    if (cardAsp > imgAsp) {
      float sc = imgAsp / cardAsp;
      return vec2(uv.x, (uv.y - 0.5) * sc + 0.5);
    } else {
      float sc = cardAsp / imgAsp;
      return vec2((uv.x - 0.5) * sc + 0.5, uv.y);
    }
  }

  void main() {
    vec2 p = (vUv - 0.5) * vSize;
    vec2 halfSize = 0.5 * vSize;
    float r = 0.048 * vSize.x;
    vec2 q = abs(p) - (halfSize - r);
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
    float alpha = (1.0 - smoothstep(-0.8, 0.8, d)) * uAlpha;
    if (alpha <= 0.001) discard;

    float cardAsp = vSize.x / max(vSize.y, 1.0);
    vec2 sampleUv = coverUv(vUv, cardAsp, uImgAspect);

    vec2 grid = vec2(5.0, 7.0);
    vec2 cell = floor(clamp(vUv, 0.0, 0.999) * grid);
    vec2 cellCenterUv = coverUv((cell + 0.5) / grid, cardAsp, uImgAspect);

    vec3 texCol = uLoaded > 0.5 ? texture2D(uTex, sampleUv).rgb : vec3(0.08, 0.07, 0.12);
    vec3 cellCol = uLoaded > 0.5 ? texture2D(uTex, cellCenterUv).rgb : vec3(0.08, 0.07, 0.12);

    float thresh = hash(cell + uSeed) * 0.92 + 0.04;
    vec3 col;
    if (thresh > uRev) {
      col = vec3(0.043, 0.041, 0.068);
    } else {
      float distOpen = uRev - thresh;
      float pixMask = step(distOpen, 0.12) * (1.0 - smoothstep(0.88, 1.0, uRev));
      vec3 pixCol = mix(texCol, cellCol * 0.8, 0.85);
      col = mix(texCol, pixCol, pixMask);
    }

    // Subtle bottom contrast gradient so titles & edge rims read crisply
    float botShade = smoothstep(0.32, 0.0, vUv.y);
    col *= mix(1.0, 0.72, botShade * 0.55);

    col *= 1.0 + 0.12 * uHover;
    gl_FragColor = vec4(col, alpha);
  }
`;

const GLASS_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const GLASS_FRAGMENT_SHADER = `
  uniform sampler2D tScene;
  uniform vec2 uRes;
  uniform float uTime;

  varying vec2 vUv;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - (b - r);
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 uv = vUv;
    vec2 px = uv * uRes;
    float minDim = min(uRes.x, uRes.y);
    float cornerR = 0.16 * minDim;

    vec2 halfB = 0.5 * uRes;
    vec2 centerP = px - halfB;

    float sd = sdRoundedBox(centerP, halfB, cornerR);
    float d = max(0.0, -sd);

    float rim = 0.14 * minDim * (1.0 + 0.25 * smoothstep(0.25, 0.0, uv.y));
    float t = clamp(1.0 - d / rim, 0.0, 1.0);

    float eps = 1.0;
    float dX = sdRoundedBox(centerP + vec2(eps, 0.0), halfB, cornerR) -
               sdRoundedBox(centerP - vec2(eps, 0.0), halfB, cornerR);
    float dY = sdRoundedBox(centerP + vec2(0.0, eps), halfB, cornerR) -
               sdRoundedBox(centerP - vec2(0.0, eps), halfB, cornerR);
    vec2 n = normalize(vec2(dX, dY) + vec2(1e-6));
    vec2 tang = vec2(-n.y, n.x);

    vec2 disp = n * (t * t * rim * 0.42);
    float spread = t * t * t * 0.0026 * minDim;

    vec3 col = vec3(0.0);
    for (int i = -2; i <= 2; i++) {
      vec2 tOff = tang * (float(i) * spread);
      vec2 uvR = clamp((px - disp * 1.06 + tOff) / uRes, 0.001, 0.999);
      vec2 uvG = clamp((px - disp * 1.00 + tOff) / uRes, 0.001, 0.999);
      vec2 uvB = clamp((px - disp * 0.94 + tOff) / uRes, 0.001, 0.999);
      col.r += texture2D(tScene, uvR).r;
      col.g += texture2D(tScene, uvG).g;
      col.b += texture2D(tScene, uvB).b;
    }
    col /= 5.0;

    float ang = atan((px.y - 0.5 * uRes.y) / uRes.y, (px.x - 0.5 * uRes.x) / uRes.x);
    float T = uTime;

    float lr = 0.5 + 0.5 * (0.62 * sin(2.0 * ang + 0.55 * T) + 0.38 * sin(3.0 * ang - 0.41 * T + 1.7));
    float lg = 0.5 + 0.5 * (0.62 * sin(2.0 * ang - 0.47 * T + 2.3) + 0.38 * sin(ang - 0.33 * T + 4.1));
    float lb = 0.5 + 0.5 * (0.62 * sin(ang + 0.38 * T + 4.6) + 0.38 * sin(3.0 * ang + 0.52 * T + 0.9));

    lr = smoothstep(0.32, 0.9, lr);
    lg = smoothstep(0.32, 0.9, lg);
    lb = smoothstep(0.32, 0.9, lb);

    float k = clamp(
      min(
        min(uv.x, 1.0 - uv.x) / 0.1,
        min(uv.y / 0.16, (1.0 - uv.y) / 0.08)
      ),
      0.0,
      1.0
    );
    float mask = pow(1.0 - k, 1.8);

    // Subtle crimson/gold/violet GTA perimeter iridescence
    vec3 light = vec3(lr * 0.95, lg * 0.42, lb * 0.72) + vec3(0.24, 0.09, 0.2);
    col += light * mask * 0.24;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const SCOPED_CSS = `
.hwm-vlg-runway {
  position: relative;
  width: 100%;
  height: 100dvh;
  overflow: hidden;
  background: #090812;
}
.hwm-vlg-stage {
  position: relative;
  width: 100%;
  height: 100dvh;
  overflow: hidden;
  background: #090812;
  user-select: none;
  touch-action: pan-y;
}
.hwm-vlg-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
.hwm-vlg-labels {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 4;
}
.hwm-vlg-card-label {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: bottom left;
  font-family: "JetBrains Mono", monospace;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #fff9cb;
  background: rgba(10, 8, 20, 0.78);
  border: 1px solid rgba(255, 249, 203, 0.24);
  padding: 2px 7px;
  border-radius: 4px;
  white-space: nowrap;
  will-change: transform, opacity;
}
.hwm-vlg-topbar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 72px 24px 12px;
  pointer-events: none;
}
.hwm-vlg-topbar > * {
  pointer-events: auto;
}
.hwm-vlg-title-block {
  position: absolute;
  left: 50%;
  bottom: 72px;
  transform: translateX(-50%);
  text-align: center;
  z-index: 8;
  pointer-events: none;
  width: min(92%, 780px);
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.hwm-vlg-title-block.is-grid-hidden {
  opacity: 0;
  transform: translateX(-50%) translateY(10px);
}
.hwm-vlg-stage-title {
  font-family: "Anton", "Round Bold", Impact, sans-serif;
  font-size: clamp(1.75rem, 4.5vw, 3.6rem);
  line-height: 0.98;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: #fff9cb;
  text-shadow: 0 6px 24px rgba(0, 0, 0, 0.95), 3px 3px 0px #000;
}
.hwm-vlg-stage-sub {
  font-family: "JetBrains Mono", monospace;
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #ffb0c4;
  margin-top: 6px;
}
.hwm-vlg-rule {
  position: absolute;
  left: 50%;
  bottom: 54px;
  transform: translateX(-50%);
  width: min(280px, 60vw);
  height: 2px;
  background: rgba(255, 249, 203, 0.22);
  z-index: 8;
  transition: opacity 0.25s ease;
}
.hwm-vlg-rule.is-grid-hidden {
  opacity: 0;
}
.hwm-vlg-rule-tick {
  position: absolute;
  top: -4px;
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: #e63946;
  border: 2px solid #fff9cb;
  transform: translateX(-50%);
  transition: left 0.25s ease-out;
}
.hwm-vlg-bottombar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 14px 24px;
  background: linear-gradient(to top, rgba(7, 6, 15, 0.9), transparent);
}
.hwm-vlg-blocks {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  grid-template-rows: repeat(5, 1fr);
  pointer-events: none;
}
.hwm-vlg-block {
  background: #0d0b17;
  transition: opacity 0.35s ease;
}
@media (max-width: 768px) {
  .hwm-vlg-topbar {
    padding: 70px 12px 10px;
    gap: 8px;
  }
  .hwm-vlg-title-block {
    bottom: 84px;
  }
  .hwm-vlg-rule {
    bottom: 66px;
  }
  .hwm-vlg-card-label {
    font-size: 9px;
    max-width: 150px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .hwm-vlg-bottombar {
    flex-wrap: wrap;
    justify-content: center;
    padding: 10px 12px;
    gap: 6px 12px;
  }
}
`;

export function VektorLabGallery({
  events,
  brandName = "HACK WITH MUMBAI",
  studioCode = "HWI ARCHIVE",
  copyrightText = "SCROLL TO ORBIT EDITIONS • CLICK ANY CARD FOR FULL GALLERY",
  initialPalette = "OBSIDIAN",
  onOpenRegister,
  className = "",
}: VektorLabGalleryProps) {
  const totalCards = events.length * COPIES;
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);

  const initPal = PALETTES.find((p) => p.name === initialPalette) ?? PALETTES[0];

  const [activeIndex, setActiveIndex] = useState(0);
  const [gridMode, setGridMode] = useState(false);
  const [sfxOn, setSfxOn] = useState(false);
  const [palette, setPalette] = useState<PaletteName>(initPal.name);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [detailIdx, setDetailIdx] = useState<number | null>(null);
  const [detailPhotoIdx, setDetailPhotoIdx] = useState(0);
  const [detailBlocksHidden, setDetailBlocksHidden] = useState<boolean[]>(() =>
    Array(35).fill(false)
  );

  const sfxRef = useRef(false);
  const gridModeRef = useRef(false);
  const detailOpenRef = useRef(false);
  const scrollTargetRef = useRef(0);
  const dragOffsetRef = useRef(0);
  const targetRef = useRef(0);
  const posRef = useRef(0);
  const targetBaseRef = useRef<[number, number, number]>([
    initPal.rgb[0],
    initPal.rgb[1],
    initPal.rgb[2],
  ]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const blockTimersRef = useRef<number[]>([]);
  const triggerGridRevealRef = useRef<(() => void) | null>(null);
  const selectGridWinnersRef = useRef<(() => void) | null>(null);
  const scrollProgressRef = useRef(0);
  const pitchRef = useRef(0.203);

  useEffect(() => {
    sfxRef.current = sfxOn;
  }, [sfxOn]);

  useEffect(() => {
    gridModeRef.current = gridMode;
  }, [gridMode]);

  useEffect(() => {
    const isOpen = detailIdx !== null;
    detailOpenRef.current = isOpen;
    if (typeof window !== "undefined") {
      const lenis = (window as unknown as { lenis?: { stop?: () => void; start?: () => void } }).lenis;
      if (isOpen) {
        lenis?.stop?.();
        document.body.style.overflow = "hidden";
      } else {
        lenis?.start?.();
        document.body.style.overflow = "";
      }
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [detailIdx]);

  const playBlip = useCallback((freq: number, force = false) => {
    if (!force && !sfxRef.current) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.03, ctx.currentTime + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.07);
    } catch {
      // Audio unavailable
    }
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 1800);
  }, []);

  const triggerBlockReveal = useCallback(() => {
    blockTimersRef.current.forEach((id) => window.clearTimeout(id));
    blockTimersRef.current = [];
    setDetailBlocksHidden(Array(35).fill(false));
    for (let i = 0; i < 35; i++) {
      const delay = 140 + Math.random() * 480;
      const t = window.setTimeout(() => {
        setDetailBlocksHidden((prev) => {
          const next = [...prev];
          next[i] = true;
          return next;
        });
      }, delay);
      blockTimersRef.current.push(t);
    }
  }, []);

  const openDetail = useCallback(
    (expIndex: number) => {
      setDetailIdx(expIndex);
      setDetailPhotoIdx(0);
      triggerBlockReveal();
      playBlip(440);
    },
    [playBlip, triggerBlockReveal]
  );

  const closeDetail = useCallback(() => {
    blockTimersRef.current.forEach((id) => window.clearTimeout(id));
    blockTimersRef.current = [];
    setDetailIdx(null);
  }, []);

  const stepCarousel = useCallback(
    (dir: number) => {
      if (gridModeRef.current || detailOpenRef.current) return;
      dragOffsetRef.current += dir * pitchRef.current;
      targetRef.current = scrollTargetRef.current + dragOffsetRef.current;
      playBlip(dir > 0 ? 520 : 380);
    },
    [playBlip]
  );

  // GSAP ScrollTrigger pins the stage and drives the horizontal gallery from first to last edition with zero blank gap
  useEffect(() => {
    const runway = runwayRef.current;
    if (!runway || events.length <= 1) return;

    const st = ScrollTrigger.create({
      trigger: runway,
      start: "top top",
      end: () => {
        const steps = Math.max(1, events.length - 1);
        const perStep =
          typeof window !== "undefined" && window.innerWidth < 768 ? 36 : 48;
        return `+=${steps * perStep}%`;
      },
      pin: true,
      scrub: 0.35,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
        if (gridModeRef.current || detailOpenRef.current) return;
        const maxOffset = Math.max(0, (events.length - 1) * pitchRef.current);
        scrollTargetRef.current = self.progress * maxOffset;
        targetRef.current = scrollTargetRef.current + dragOffsetRef.current;
      },
    });

    const rafRefresh = requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafRefresh);
      st.kill();
    };
  }, [events.length]);

  const handleToggleGrid = useCallback(() => {
    setGridMode((prev) => {
      const next = !prev;
      gridModeRef.current = next;
      if (next) selectGridWinnersRef.current?.();
      triggerGridRevealRef.current?.();
      showToast(next ? "GRID OVERVIEW" : "3D CAROUSEL VIEW");
      return next;
    });
  }, [showToast]);

  const handleToggleSfx = useCallback(() => {
    setSfxOn((prev) => {
      const next = !prev;
      sfxRef.current = next;
      if (next) playBlip(660, true);
      return next;
    });
  }, [playBlip]);

  const handleSelectPalette = useCallback((p: (typeof PALETTES)[number]) => {
    setPalette(p.name);
    targetBaseRef.current = [p.rgb[0], p.rgb[1], p.rgb[2]];
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas || events.length === 0) return;

    let W = Math.max(1, stage.clientWidth);
    let H = Math.max(1, stage.clientHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, W < 768 ? 1.25 : 2);

    let layout = getLayoutMetrics(W);
    pitchRef.current = layout.pitch;
    let span = totalCards * layout.pitch;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: W >= 768,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    renderer.autoClear = true;

    const rt = new THREE.WebGLRenderTarget(
      Math.max(1, Math.round(W * dpr)),
      Math.max(1, Math.round(H * dpr)),
      {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
      }
    );

    const scene = new THREE.Scene();
    const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);

    const resVec = new THREE.Vector2(W, H);
    const baseVec = new THREE.Vector3(...targetBaseRef.current);

    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const bgMat = new THREE.ShaderMaterial({
      uniforms: { uBase: { value: baseVec } },
      vertexShader: BG_VERTEX_SHADER,
      fragmentShader: BG_FRAGMENT_SHADER,
      depthTest: false,
      depthWrite: false,
    });
    const bgMesh = new THREE.Mesh(quadGeo, bgMat);
    bgMesh.renderOrder = 0;
    bgMesh.frustumCulled = false;
    scene.add(bgMesh);

    const texLoader = new THREE.TextureLoader();
    const loadedTex: Array<THREE.Texture | null> = Array(events.length).fill(null);
    const imgAspects: number[] = Array(events.length).fill(1.33);
    const cardGeo = new THREE.PlaneGeometry(1, 1, 48, 1);

    interface CardState {
      mesh: THREE.Mesh;
      mat: THREE.ShaderMaterial;
      expIdx: number;
      xNorm: number;
      hoverVal: number;
      scaleVal: number;
      alphaVal: number;
      revVal: number;
      revStart: number;
      revActive: boolean;
      wasVisible: boolean;
      introDone: boolean;
      gridRect: GridRect;
    }

    const cards: CardState[] = [];
    const gridWinners = new Array<number>(events.length).fill(events.length);

    for (let i = 0; i < totalCards; i++) {
      const expIdx = i % events.length;
      const gr = getGridRect(expIdx, events.length, W, H);
      const isMob = W < 760;
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uX: { value: 0 },
          uRes: { value: resVec },
          uS: { value: 1 },
          uGrid: { value: 0 },
          uGR: { value: new THREE.Vector4(gr.x, gr.y, gr.w, gr.h) },
          uCardW: { value: layout.cardW },
          uTopBase: { value: isMob ? 0.2 : 0.175 },
          uBotBase: { value: isMob ? 0.62 : 0.65 },
          uDistMul: { value: isMob ? 1.35 : 1.0 },
          uTex: { value: null },
          uLoaded: { value: 0 },
          uImgAspect: { value: 1.33 },
          uRev: { value: 0 },
          uSeed: { value: i * 1.37 + 0.23 },
          uHover: { value: 0 },
          uAlpha: { value: 1 },
        },
        vertexShader: CARD_VERTEX_SHADER,
        fragmentShader: CARD_FRAGMENT_SHADER,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      });

      const mesh = new THREE.Mesh(cardGeo, mat);
      mesh.renderOrder = 1;
      mesh.frustumCulled = false;
      scene.add(mesh);

      const initX = wrapX(i * layout.pitch - posRef.current, span);
      cards.push({
        mesh,
        mat,
        expIdx,
        xNorm: initX,
        hoverVal: 0,
        scaleVal: 1,
        alphaVal: 1,
        revVal: 0,
        revStart: 0,
        revActive: false,
        wasVisible: Math.abs(initX) < 0.72,
        introDone: false,
        gridRect: gr,
      });
    }

    events.forEach((ev, idx) => {
      texLoader.load(
        ev.image,
        (tex) => {
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.generateMipmaps = false;
          loadedTex[idx] = tex;
          const img = tex.image as HTMLImageElement | undefined;
          if (img && img.width && img.height) {
            imgAspects[idx] = img.width / img.height;
          }
          for (const c of cards) {
            if (c.expIdx === idx) {
              c.mat.uniforms.uTex.value = tex;
              c.mat.uniforms.uLoaded.value = 1;
              c.mat.uniforms.uImgAspect.value = imgAspects[idx];
            }
          }
        },
        undefined,
        () => {}
      );
    });

    const postScene = new THREE.Scene();
    const postMat = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: rt.texture },
        uRes: { value: resVec },
        uTime: { value: 0 },
      },
      vertexShader: GLASS_VERTEX_SHADER,
      fragmentShader: GLASS_FRAGMENT_SHADER,
      depthTest: false,
      depthWrite: false,
    });
    const postMesh = new THREE.Mesh(quadGeo, postMat);
    postMesh.frustumCulled = false;
    postScene.add(postMesh);

    const selectGridWinners = () => {
      for (let e = 0; e < events.length; e++) {
        let bestIdx = e;
        let bestDist = Infinity;
        for (let copy = 0; copy < COPIES; copy++) {
          const m = copy * events.length + e;
          const dist = Math.abs(wrapX(m * layout.pitch - posRef.current, span));
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = m;
          }
        }
        gridWinners[e] = bestIdx;
      }
    };
    selectGridWinnersRef.current = selectGridWinners;
    selectGridWinners();

    const triggerGridReveal = () => {
      const now = performance.now();
      for (const c of cards) {
        c.introDone = true;
        c.revVal = 0;
        c.revStart = now + Math.random() * 120;
        c.revActive = true;
      }
    };
    triggerGridRevealRef.current = triggerGridReveal;

    let gridProg = 0;
    let hoveredCardIdx = -1;
    let lastCenterIdx = 0;
    let scrambleCounter = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartTarget = 0;
    let dragMoved = 0;

    const getLocalXY = (clientX: number, clientY: number) => {
      const rect = stage.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top };
    };

    const pickCard = (localX: number, localY: number): number => {
      for (let i = 0; i < cards.length; i++) {
        const c = cards[i];
        if (c.alphaVal < 0.25) continue;
        const tl = cardPt(
          c.xNorm,
          0,
          1,
          c.scaleVal,
          gridProg,
          c.gridRect,
          layout.cardW,
          W,
          H
        );
        const tr = cardPt(
          c.xNorm,
          1,
          1,
          c.scaleVal,
          gridProg,
          c.gridRect,
          layout.cardW,
          W,
          H
        );
        const bl = cardPt(
          c.xNorm,
          0,
          0,
          c.scaleVal,
          gridProg,
          c.gridRect,
          layout.cardW,
          W,
          H
        );
        if (localX < tl.x || localX > tr.x) continue;
        const u = (localX - tl.x) / Math.max(1, tr.x - tl.x);
        const topY = tl.y + (tr.y - tl.y) * u;
        if (localY >= topY && localY <= bl.y) return i;
      }
      return -1;
    };

    const handleResize = () => {
      W = Math.max(1, stage.clientWidth);
      H = Math.max(1, stage.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, W < 768 ? 1.25 : 2);
      layout = getLayoutMetrics(W);
      pitchRef.current = layout.pitch;
      span = totalCards * layout.pitch;
      const maxOffset = Math.max(0, (events.length - 1) * pitchRef.current);
      scrollTargetRef.current = scrollProgressRef.current * maxOffset;
      targetRef.current = scrollTargetRef.current + dragOffsetRef.current;
      renderer.setPixelRatio(dpr);
      renderer.setSize(W, H, false);
      rt.setSize(Math.max(1, Math.round(W * dpr)), Math.max(1, Math.round(H * dpr)));
      resVec.set(W, H);
      const isMob = W < 760;
      for (const c of cards) {
        const gr = getGridRect(c.expIdx, events.length, W, H);
        c.gridRect = gr;
        c.mat.uniforms.uGR.value.set(gr.x, gr.y, gr.w, gr.h);
        c.mat.uniforms.uCardW.value = layout.cardW;
        c.mat.uniforms.uTopBase.value = isMob ? 0.2 : 0.175;
        c.mat.uniforms.uBotBase.value = isMob ? 0.62 : 0.65;
        c.mat.uniforms.uDistMul.value = isMob ? 1.35 : 1.0;
      }
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(stage);

    // Only capture horizontal wheel swipes / Shift+wheel so normal page scrolling works naturally
    const onWheel = (e: WheelEvent) => {
      if (detailOpenRef.current || gridModeRef.current) return;
      const isHorizontalIntent =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (!isHorizontalIntent) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      dragOffsetRef.current += delta * 0.00055;
      targetRef.current = scrollTargetRef.current + dragOffsetRef.current;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (detailOpenRef.current) return;
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartTarget = dragOffsetRef.current;
      dragMoved = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (detailOpenRef.current) {
        hoveredCardIdx = -1;
        canvas.style.cursor = "default";
        return;
      }
      if (isDragging && !gridModeRef.current) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        dragMoved = Math.max(dragMoved, Math.hypot(dx, dy));
        dragOffsetRef.current = dragStartTarget - (dx / Math.max(1, W)) * 1.15;
        targetRef.current = scrollTargetRef.current + dragOffsetRef.current;
      }
      const { x, y } = getLocalXY(e.clientX, e.clientY);
      hoveredCardIdx = pickCard(x, y);
      canvas.style.cursor = hoveredCardIdx !== -1 ? "pointer" : isDragging ? "grabbing" : "grab";
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (detailOpenRef.current) return;
      if (dragMoved < 6) {
        const { x, y } = getLocalXY(e.clientX, e.clientY);
        const picked = pickCard(x, y);
        if (picked !== -1) openDetail(cards[picked].expIdx);
      }
    };

    const onPointerLeave = () => {
      isDragging = false;
      hoveredCardIdx = -1;
      canvas.style.cursor = "grab";
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && detailOpenRef.current) {
        closeDetail();
        return;
      }
      if (detailOpenRef.current || gridModeRef.current) return;
      if (e.key === "ArrowRight") stepCarousel(1);
      else if (e.key === "ArrowLeft") stepCarousel(-1);
    };

    const onContextLost = (e: Event) => e.preventDefault();

    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("keydown", onKeyDown);
    canvas.addEventListener("webglcontextlost", onContextLost);

    let rafId = 0;
    let visible = true;
    let cancelled = false;
    const startTime = performance.now();
    let lastTime = startTime;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const tick = (now: number) => {
      if (cancelled) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsedSec = (now - startTime) / 1000;

      const tb = targetBaseRef.current;
      baseVec.x += (tb[0] - baseVec.x) * 0.06;
      baseVec.y += (tb[1] - baseVec.y) * 0.06;
      baseVec.z += (tb[2] - baseVec.z) * 0.06;

      const ease = 1 - Math.pow(1 - 0.14, dt * 30);
      posRef.current += (targetRef.current - posRef.current) * ease;

      const gridTarget = gridModeRef.current ? 1 : 0;
      gridProg += (gridTarget - gridProg) * (1 - Math.pow(0.88, dt * 60));

      let bestCenterMesh = 0;
      let bestCenterAbs = Infinity;

      for (let i = 0; i < cards.length; i++) {
        const c = cards[i];
        const x = wrapX(i * layout.pitch - posRef.current, span);
        c.xNorm = x;

        const absX = Math.abs(x);
        if (absX < bestCenterAbs) {
          bestCenterAbs = absX;
          bestCenterMesh = i;
        }

        const isHov = hoveredCardIdx === i ? 1 : 0;
        c.hoverVal += (isHov - c.hoverVal) * Math.min(1, dt * 14);
        c.scaleVal = 1 + 0.025 * c.hoverVal;

        const isWinner = gridWinners[c.expIdx] === i;
        const targetAlpha = gridModeRef.current
          ? isWinner
            ? 1
            : 0
          : isWinner
          ? 1
          : 1 - gridProg;
        c.alphaVal += (targetAlpha - c.alphaVal) * Math.min(1, dt * 12);

        const onVis = absX < 0.72;
        if (prefersReduced) {
          c.introDone = true;
          c.wasVisible = onVis;
          c.revVal = 1;
        } else if (!c.introDone) {
          if (onVis) {
            const intro = Math.max(0, Math.min(1, (elapsedSec - 0.15 - absX * 0.6) / 0.85));
            c.revVal = intro;
            if (intro >= 1) {
              c.introDone = true;
              c.wasVisible = true;
            }
          } else {
            c.introDone = true;
            c.wasVisible = false;
            c.revVal = 0;
          }
        } else {
          if (onVis && !c.wasVisible) {
            c.wasVisible = true;
            c.revVal = 0;
            c.revStart = now + Math.random() * 100;
            c.revActive = true;
          } else if (!onVis && c.wasVisible && !gridModeRef.current) {
            c.wasVisible = false;
            c.revActive = false;
            c.revVal = 0;
          }
          if (c.revActive) {
            const prog = (now - c.revStart) / 680;
            if (prog >= 1) {
              c.revVal = 1;
              c.revActive = false;
            } else if (prog > 0) {
              c.revVal = prog;
            } else {
              c.revVal = 0;
            }
          }
        }

        const u = c.mat.uniforms;
        u.uX.value = x;
        u.uS.value = c.scaleVal;
        u.uGrid.value = gridProg;
        u.uRev.value = c.revVal;
        u.uHover.value = c.hoverVal;
        u.uAlpha.value = c.alphaVal;

        const lblEl = labelRefs.current[i];
        if (lblEl) {
          const tl = cardPt(
            x,
            0,
            1,
            c.scaleVal,
            gridProg,
            c.gridRect,
            layout.cardW,
            W,
            H
          );
          const tr = cardPt(
            x,
            1,
            1,
            c.scaleVal,
            gridProg,
            c.gridRect,
            layout.cardW,
            W,
            H
          );
          const onScreen = tr.x > -60 && tl.x < W + 60 && c.alphaVal > 0.05;
          if (onScreen) {
            const angle = (Math.atan2(tr.y - tl.y, tr.x - tl.x) * 180) / Math.PI;
            lblEl.style.transform = `translate3d(${(tl.x + 2).toFixed(2)}px, ${(
              tl.y -
              0.008 * H
            ).toFixed(2)}px, 0) translateY(-100%) rotate(${angle.toFixed(3)}deg)`;
            lblEl.style.opacity = String(c.alphaVal);
          } else {
            lblEl.style.opacity = "0";
          }
        }
      }

      const centerExp = cards[bestCenterMesh].expIdx;
      if (centerExp !== lastCenterIdx) {
        lastCenterIdx = centerExp;
        setActiveIndex(centerExp);
        playBlip(1100);
      }

      const delta = Math.abs(targetRef.current - posRef.current);
      if (titleRef.current) {
        if (!prefersReduced && delta > 0.006) {
          if (scrambleCounter % 3 === 0) {
            titleRef.current.textContent = randomCode();
          }
          scrambleCounter++;
        } else {
          titleRef.current.textContent = events[centerExp].title;
          scrambleCounter = 0;
        }
      }

      renderer.setRenderTarget(rt);
      renderer.clear();
      renderer.render(scene, orthoCam);

      postMat.uniforms.uTime.value = elapsedSec;
      renderer.setRenderTarget(null);
      renderer.render(postScene, orthoCam);

      rafId = visible ? requestAnimationFrame(tick) : 0;
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !rafId && !cancelled) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    });
    io.observe(stage);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("keydown", onKeyDown);
      canvas.removeEventListener("webglcontextlost", onContextLost);

      for (const c of cards) c.mat.dispose();
      for (const tex of loadedTex) tex?.dispose();
      cardGeo.dispose();
      quadGeo.dispose();
      bgMat.dispose();
      postMat.dispose();
      rt.dispose();
      renderer.dispose();
    };
  }, [closeDetail, events, openDetail, playBlip, stepCarousel, totalCards]);

  const activeEvent = events[activeIndex] ?? events[0];
  const detailEvent = detailIdx !== null ? events[detailIdx] : null;
  const detailGallery = detailEvent
    ? detailEvent.gallery.length
      ? detailEvent.gallery
      : [detailEvent.image]
    : [];
  const activeDetailPhoto =
    detailGallery[detailPhotoIdx % Math.max(1, detailGallery.length)] || "";
  const maxRuleIdx = Math.max(1, events.length - 1);

  return (
    <div className={className}>
      <style>{SCOPED_CSS}</style>

      {/* Scroll-Driven Full-Screen Sticky Runway (Edge-to-Edge, No Box Border) */}
      <div ref={runwayRef} className="hwm-vlg-runway">
        <div ref={stageRef} className="hwm-vlg-stage">
          <canvas
            ref={canvasRef}
            className="hwm-vlg-canvas"
            aria-label={`${brandName} interactive event gallery`}
          />

          {/* Dynamic Angled Perspective Card Labels */}
          <div className="hwm-vlg-labels" aria-hidden="true">
            {Array.from({ length: totalCards }).map((_, i) => {
              const ev = events[i % events.length];
              return (
                <div
                  key={i}
                  ref={(el) => {
                    labelRefs.current[i] = el;
                  }}
                  className="hwm-vlg-card-label"
                  style={{ opacity: 0 }}
                >
                  {ev.edition} • {ev.code || ev.title}
                </div>
              );
            })}
          </div>

          {/* Stage Top HUD Bar */}
          <div className="hwm-vlg-topbar">
            <div className="flex items-center gap-2">
              <span className="bg-[#e63946] text-white font-mono text-[10px] sm:text-xs font-black uppercase px-3 py-1 rounded-md border border-black shadow-[2px_2px_0px_#000]">
                {studioCode}
              </span>
              <span className="hidden sm:inline-block font-mono text-[11px] uppercase tracking-widest text-[#fff9cb]/75">
                {events.length} VERIFIED EDITIONS • SCROLL TO EXPLORE
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => openDetail(activeIndex)}
                className="inline-flex items-center gap-1.5 bg-[#fff9cb] hover:bg-white text-black font-round-bold text-[10px] sm:text-xs font-black uppercase px-2.5 sm:px-3.5 min-h-[36px] rounded-md border-2 border-black shadow-[3px_3px_0px_#e63946] cursor-pointer transition-transform hover:-translate-y-0.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#e63946]" />
                <span className="sm:hidden">INSPECT</span>
                <span className="hidden sm:inline">Inspect Edition</span>
              </button>

              <button
                type="button"
                onClick={handleToggleGrid}
                className="inline-flex items-center gap-1.5 bg-black/75 hover:bg-black text-[#fff9cb] font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2.5 sm:px-3 min-h-[36px] rounded-md border border-white/20 cursor-pointer transition-colors"
              >
                {gridMode ? (
                  <>
                    <Rows3 className="w-3.5 h-3.5 text-[#ffd23f]" />
                    <span>CAROUSEL</span>
                  </>
                ) : (
                  <>
                    <Grid2X2 className="w-3.5 h-3.5 text-[#ff3d8b]" />
                    <span>GRID VIEW</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Active Event Headline & Scrambler */}
          <div
            className={`hwm-vlg-title-block ${gridMode ? "is-grid-hidden" : ""}`}
          >
            <div ref={titleRef} className="hwm-vlg-stage-title" aria-live="polite">
              {activeEvent?.title ?? ""}
            </div>
            {activeEvent && (
              <div className="hwm-vlg-stage-sub">
                {activeEvent.date} • {activeEvent.gallery.length} PHOTOS • SCROLL OR CLICK CARD TO EXPLORE
              </div>
            )}
          </div>

          {/* Horizontal Progress Rule */}
          <div
            className={`hwm-vlg-rule ${gridMode ? "is-grid-hidden" : ""}`}
            aria-hidden="true"
          >
            <div
              className="hwm-vlg-rule-tick"
              style={{ left: `${(activeIndex / maxRuleIdx) * 100}%` }}
            />
          </div>

          {/* Bottom HUD Footer: SFX Toggle, Hint, Palette Switcher */}
          <div className="hwm-vlg-bottombar">
            <button
              type="button"
              onClick={handleToggleSfx}
              aria-pressed={sfxOn}
              className="inline-flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-zinc-300 hover:text-white cursor-pointer min-h-[36px] px-2"
            >
              {sfxOn ? (
                <Volume2 className="w-3.5 h-3.5 text-[#ffd23f]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-zinc-400" />
              )}
              <span>SFX</span>
            </button>

            <span className="hidden md:inline-block font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
              {copyrightText}
            </span>

            <div className="flex items-center justify-center flex-wrap gap-x-2.5 gap-y-1 sm:gap-3" role="group" aria-label="Atmosphere palette">
              {PALETTES.map((p) => {
                const isActive = palette === p.name;
                return (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => handleSelectPalette(p)}
                    aria-pressed={isActive}
                    className={`font-mono text-[9px] sm:text-[10px] uppercase tracking-wider cursor-pointer transition-colors py-1.5 px-1 ${
                      isActive
                        ? "text-[#ffd23f] font-bold"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {isActive ? `▪ ${p.name}` : p.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Toast Notification */}
          {toastMsg && (
            <div className="absolute top-20 left-1/2 -translate-x-1/2 z-20 bg-black/90 border border-[#ffd23f]/50 text-[#fff9cb] font-mono text-[10px] uppercase tracking-widest px-3.5 py-1 rounded-full">
              {toastMsg}
            </div>
          )}
        </div>
      </div>

      {/* ── IMMERSIVE FULL-SCREEN EVENT ARCHIVE DETAIL MODAL ── */}
      {detailEvent && (
        <div
          className="fixed inset-0 z-[220] flex items-center justify-center p-3 sm:p-6 bg-black/92 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-label={detailEvent.title}
          onClick={closeDetail}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="comic-box bg-[#0e0c18] text-white max-w-5xl w-full rounded-2xl overflow-hidden border-2 border-[#fff9cb]/25 shadow-[0_32px_90px_rgba(0,0,0,0.95)] my-auto animate-in zoom-in-95 duration-200"
          >
            {/* Modal Top Header Ribbon */}
            <div className="bg-[#151224] px-5 sm:px-7 py-4 flex items-center justify-between border-b border-white/15 gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="comic-badge text-[10px] px-2.5 py-0.5 bg-[#e63946] text-white">
                    {detailEvent.edition} • {detailEvent.badge}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#ffd23f]">
                    <Calendar className="w-3 h-3" />
                    {detailEvent.date}
                  </span>
                  {detailEvent.duration && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#05d9e8]">
                      <Clock className="w-3 h-3" />
                      {detailEvent.duration}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-300">
                    <MapPin className="w-3 h-3 text-[#ff3d8b]" />
                    {detailEvent.venue}
                  </span>
                </div>
                <h3 className="font-round-bold text-xl sm:text-3xl font-black uppercase text-[#fff9cb] truncate">
                  {detailEvent.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={closeDetail}
                aria-label="Close archive detail"
                className="w-11 h-11 flex items-center justify-center rounded-lg bg-white/5 hover:bg-[#e63946] text-white border border-white/15 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content Split: Independent Event Photo Gallery (Left) + Event Narrative & Stats (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 sm:p-7 max-h-[82vh] overflow-y-auto">
              {/* Left Gallery Column */}
              <div className="lg:col-span-6 flex flex-col">
                <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden border-2 border-white/15 bg-black">
                  <img
                    src={activeDetailPhoto}
                    alt={`${detailEvent.title} photograph ${detailPhotoIdx + 1}`}
                    className="w-full h-full object-contain"
                  />

                  {/* 5x7 Pixelated Block Reveal Animation */}
                  <div className="hwm-vlg-blocks" aria-hidden="true">
                    {detailBlocksHidden.map((hidden, idx) => (
                      <div
                        key={idx}
                        className="hwm-vlg-block"
                        style={{ opacity: hidden ? 0 : 1 }}
                      />
                    ))}
                  </div>

                  {/* Photo Counter Pill */}
                  <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-sm border border-white/20 px-2.5 py-1 rounded font-mono text-[10px] font-bold text-[#fff9cb]">
                    PHOTO {detailPhotoIdx + 1} / {detailGallery.length}
                  </div>

                  {/* Gallery Prev / Next Arrows */}
                  {detailGallery.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setDetailPhotoIdx(
                            (prev) => (prev - 1 + detailGallery.length) % detailGallery.length
                          );
                          triggerBlockReveal();
                        }}
                        aria-label="Previous event photo"
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/80 hover:bg-[#e63946] text-white border border-white/25 flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDetailPhotoIdx((prev) => (prev + 1) % detailGallery.length);
                          triggerBlockReveal();
                        }}
                        aria-label="Next event photo"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/80 hover:bg-[#e63946] text-white border border-white/25 flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </div>

                {/* Independent Event Thumbnails Grid */}
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 mt-3">
                  {detailGallery.map((imgSrc, idx) => (
                    <button
                      key={imgSrc}
                      type="button"
                      onClick={() => {
                        setDetailPhotoIdx(idx);
                        triggerBlockReveal();
                      }}
                      className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        idx === detailPhotoIdx
                          ? "border-[#ffd23f] scale-105 shadow-[0_0_12px_rgba(255,210,63,0.45)]"
                          : "border-white/15 opacity-65 hover:opacity-100"
                      }`}
                      aria-label={`View ${detailEvent.title} photo ${idx + 1}`}
                    >
                      <img
                        src={imgSrc}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Narrative, Stats & Highlights Column */}
              <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <div>
                    <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#ff3d8b] block mb-1">
                      {detailEvent.tagline}
                    </span>
                    <p className="text-xs sm:text-sm text-zinc-200 font-sans leading-relaxed">
                      {detailEvent.description}
                    </p>
                  </div>

                  {/* Stats Metrics Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {detailEvent.stats.map((st, sIdx) => (
                      <div
                        key={sIdx}
                        className="bg-[#161326] border border-white/10 p-2.5 rounded-xl text-center"
                      >
                        <span className="font-round-bold text-lg sm:text-xl font-black text-[#ffd23f] block leading-none">
                          {st.value}
                        </span>
                        <span className="text-[9px] font-black uppercase text-white tracking-wider block mt-1">
                          {st.label}
                        </span>
                        <span className="text-[9px] text-zinc-400 font-sans block">
                          {st.desc}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Highlights */}
                  <div>
                    <h4 className="font-round-bold text-xs uppercase tracking-widest text-[#ffd23f] mb-2">
                      Edition Highlights &amp; Impact
                    </h4>
                    <div className="space-y-2">
                      {detailEvent.highlights.map((hl, hIdx) => (
                        <div
                          key={hIdx}
                          className="flex items-start gap-2.5 bg-white/[0.04] border border-white/10 p-2.5 rounded-lg text-xs text-zinc-200"
                        >
                          <CheckCircle className="w-4 h-4 text-[#19b5a5] shrink-0 mt-0.5" />
                          <span>{hl}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Winners / Podium (if available) */}
                  {detailEvent.winners && detailEvent.winners.length > 0 && (
                    <div>
                      <h4 className="font-round-bold text-xs uppercase tracking-widest text-[#ffd23f] mb-2 flex items-center gap-1.5">
                        <Trophy className="w-3.5 h-3.5 text-[#ffd23f]" />
                        <span>Winning Teams &amp; Podium</span>
                      </h4>
                      <div className="space-y-2">
                        {detailEvent.winners.map((win, wIdx) => (
                          <div
                            key={wIdx}
                            className="bg-[#161326] border border-[#ffd23f]/25 p-2.5 rounded-lg flex items-start justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#ffd23f]/15 text-[#ffd23f]">
                                  {win.place}
                                </span>
                                <span className="font-round-bold text-xs font-black text-white">
                                  {win.team}
                                </span>
                              </div>
                              <p className="text-[11px] text-zinc-300 mt-1">
                                {win.project}
                              </p>
                            </div>
                            <span className="font-mono text-[11px] font-bold text-[#19b5a5] shrink-0">
                              {win.prize}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Speakers & Coordinators (if available) */}
                  {detailEvent.speakers && detailEvent.speakers.length > 0 && (
                    <div>
                      <h4 className="font-round-bold text-xs uppercase tracking-widest text-[#ff3d8b] mb-2 flex items-center gap-1.5">
                        <Mic className="w-3.5 h-3.5 text-[#ff3d8b]" />
                        <span>Speakers &amp; Leadership</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {detailEvent.speakers.map((sp, spIdx) => (
                          <div
                            key={spIdx}
                            className="bg-white/[0.04] border border-white/10 p-2.5 rounded-lg"
                          >
                            <div className="text-xs font-bold text-white">
                              {sp.name}
                            </div>
                            <div className="text-[10px] text-zinc-300 leading-snug mt-0.5">
                              {sp.role}
                            </div>
                            {sp.company && (
                              <div className="font-mono text-[9px] text-[#05d9e8] mt-1 uppercase tracking-wider">
                                {sp.company}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Featured Projects (if available) */}
                  {detailEvent.featuredProjects && detailEvent.featuredProjects.length > 0 && (
                    <div>
                      <h4 className="font-round-bold text-xs uppercase tracking-widest text-[#05d9e8] mb-2 flex items-center gap-1.5">
                        <Code2 className="w-3.5 h-3.5 text-[#05d9e8]" />
                        <span>Featured Builds &amp; Case Studies</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {detailEvent.featuredProjects.map((proj, pIdx) => (
                          <div
                            key={pIdx}
                            className="bg-[#161326] border border-white/10 p-2.5 rounded-lg"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#fff9cb]">
                                {proj.name}
                              </span>
                              {proj.tag && (
                                <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-[#05d9e8]/15 text-[#05d9e8] shrink-0">
                                  {proj.tag}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-zinc-300 mt-1 leading-snug">
                              {proj.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Button */}
                <button
                  type="button"
                  onClick={() => {
                    closeDetail();
                    onOpenRegister?.("team");
                  }}
                  className="w-full comic-box bg-[#e63946] hover:bg-[#d62839] text-white py-3.5 px-6 font-round-bold text-xs sm:text-sm font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-[4px_4px_0px_#fff9cb] transition-transform hover:-translate-y-0.5"
                >
                  <span>REGISTER FOR HACK WITH MUMBAI 4.0</span>
                  <Trophy className="w-4 h-4 text-[#ffd23f]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default VektorLabGallery;
