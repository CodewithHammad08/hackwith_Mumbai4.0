/**
 * Lightweight 2D Canvas VFX engine for realistic bullet trajectories,
 * muzzle/impact flashes, shockwaves, concrete debris chips, and dust plumes.
 */

export class TimelineVfxEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: true });
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.debris = [];
    this.dust = [];
    this.sparks = [];
    this.shockwaves = [];
    this.flashes = [];
    this.activeProjectiles = [];
    this.isMobile = false;
    this.isActive = false;
    this.rafId = null;
    this.lastTime = 0;
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    this.isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.25 : 1.5);
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    if (this.ctx) {
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
  }

  hasWork() {
    return (
      this.activeProjectiles.length > 0 ||
      this.flashes.length > 0 ||
      this.shockwaves.length > 0 ||
      this.debris.length > 0 ||
      this.dust.length > 0 ||
      this.sparks.length > 0
    );
  }

  setActive(active) {
    this.isActive = Boolean(active);
    if (this.isActive && this.hasWork()) {
      this.start();
    } else if (!this.isActive) {
      this.stop();
    }
  }

  start() {
    if (this.rafId) return;
    this.lastTime = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.update(dt);
      this.render();
      if (!this.isActive || !this.hasWork()) {
        this.rafId = null;
        return;
      }
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  clear() {
    this.debris = [];
    this.dust = [];
    this.sparks = [];
    this.shockwaves = [];
    this.flashes = [];
    this.activeProjectiles = [];
    if (this.ctx) {
      this.ctx.clearRect(0, 0, this.width, this.height);
    }
  }

  /**
   * Set deterministic scroll-driven projectiles currently flying across the frame.
   * Each projectile item: { startX, startY, endX, endY, progress, accentColor, scale }
   */
  setScrollProjectiles(projectiles) {
    const next = projectiles || [];
    const hadPrev = this.activeProjectiles.length > 0;
    this.activeProjectiles = next;
    if (next.length > 0) {
      if (this.isActive) this.start();
    } else if (hadPrev && !this.hasWork() && this.ctx) {
      this.ctx.clearRect(0, 0, this.width, this.height);
    }
  }

  /**
   * Trigger a physical concrete impact burst at (x, y) in canvas CSS pixels.
   */
  spawnImpact(x, y, options = {}) {
    const {
      intensity = 1,
      accent = "#ff3d8b",
      isFinale = false,
      isTransition = false,
    } = options;

    const scaleFactor = this.isMobile ? 0.55 : 1;
    const chipCount = Math.round((isFinale ? 26 : 16) * intensity * scaleFactor);
    const dustCount = Math.round((isFinale ? 18 : 11) * intensity * scaleFactor);
    const sparkCount = Math.round((isFinale ? 24 : 15) * intensity * scaleFactor);

    // Impact muzzle/concrete flash
    this.flashes.push({
      x,
      y,
      radius: (isFinale ? 150 : 105) * intensity,
      life: 0,
      maxLife: isTransition ? 0.28 : 0.22,
      accent,
    });

    // Refractive air shockwave ring
    this.shockwaves.push({
      x,
      y,
      radius: 6,
      maxRadius: (isFinale ? 210 : 145) * intensity,
      life: 0,
      maxLife: 0.38,
      accent,
    });

    // Angular concrete fragments
    for (let i = 0; i < chipCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (130 + Math.random() * 340) * intensity;
      const size = 2.5 + Math.random() * 5.5;
      const shade = 45 + Math.floor(Math.random() * 75);
      this.debris.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 65,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 16,
        size,
        aspect: 0.45 + Math.random() * 0.55,
        color: `rgb(${shade}, ${shade}, ${shade + 4})`,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.5,
      });
    }

    // Soft concrete dust puffs
    for (let i = 0; i < dustCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (28 + Math.random() * 110) * intensity;
      this.dust.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        radius: 12 + Math.random() * 24,
        grow: 38 + Math.random() * 44,
        alpha: 0.34 + Math.random() * 0.22,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.65,
      });
    }

    // Hot metallic / neon sparks
    for (let i = 0; i < sparkCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (210 + Math.random() * 440) * intensity;
      this.sparks.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        color: i % 3 === 0 ? accent : i % 2 === 0 ? "#ffd23f" : "#fff9e6",
        width: 1.2 + Math.random() * 1.6,
        life: 0,
        maxLife: 0.18 + Math.random() * 0.26,
      });
    }

    if (this.isActive) {
      this.start();
    }
  }

  update(dt) {
    // Update flashes
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i];
      f.life += dt;
      if (f.life >= f.maxLife) this.flashes.splice(i, 1);
    }

    // Update shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.shockwaves.splice(i, 1);
      } else {
        const t = s.life / s.maxLife;
        const ease = 1 - Math.pow(1 - t, 3);
        s.radius = 6 + (s.maxRadius - 6) * ease;
      }
    }

    // Update concrete debris
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.life += dt;
      if (d.life >= d.maxLife) {
        this.debris.splice(i, 1);
        continue;
      }
      d.vx *= 0.96;
      d.vy = d.vy * 0.97 + 520 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.rot += d.vRot * dt;
    }

    // Update dust clouds
    for (let i = this.dust.length - 1; i >= 0; i--) {
      const p = this.dust[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.dust.splice(i, 1);
        continue;
      }
      p.vx *= 0.93;
      p.vy *= 0.93;
      p.vy -= 12 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.radius += p.grow * dt;
    }

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      sp.px = sp.x;
      sp.py = sp.y;
      sp.vx *= 0.94;
      sp.vy = sp.vy * 0.95 + 310 * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
    }
  }

  render() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Dust plumes
    for (let i = 0; i < this.dust.length; i++) {
      const p = this.dust[i];
      const t = p.life / p.maxLife;
      const alpha = p.alpha * (1 - t) * (1 - t);
      if (alpha <= 0.005) continue;
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
      grad.addColorStop(0, `rgba(175, 168, 162, ${alpha})`);
      grad.addColorStop(0.55, `rgba(110, 104, 100, ${alpha * 0.55})`);
      grad.addColorStop(1, "rgba(60, 56, 54, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Impact flashes
    for (let i = 0; i < this.flashes.length; i++) {
      const f = this.flashes[i];
      const t = f.life / f.maxLife;
      const alpha = Math.pow(1 - t, 2);
      const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius * (0.65 + t * 0.5));
      grad.addColorStop(0, `rgba(255, 252, 240, ${alpha * 0.95})`);
      grad.addColorStop(0.28, `rgba(255, 138, 61, ${alpha * 0.65})`);
      grad.addColorStop(0.62, `rgba(255, 61, 139, ${alpha * 0.35})`);
      grad.addColorStop(1, "rgba(255, 61, 139, 0)");
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Shockwave rings
    for (let i = 0; i < this.shockwaves.length; i++) {
      const s = this.shockwaves[i];
      const t = s.life / s.maxLife;
      const alpha = (1 - t) * 0.65;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 232, 240, ${alpha})`;
      ctx.lineWidth = Math.max(1, 3.5 * (1 - t));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Concrete fragments
    for (let i = 0; i < this.debris.length; i++) {
      const d = this.debris[i];
      const t = d.life / d.maxLife;
      const alpha = 1 - Math.pow(t, 2.5);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(d.x, d.y);
      ctx.rotate(d.rot);
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.moveTo(-d.size * 0.5, -d.size * d.aspect * 0.5);
      ctx.lineTo(d.size * 0.55, -d.size * d.aspect * 0.3);
      ctx.lineTo(d.size * 0.35, d.size * d.aspect * 0.55);
      ctx.lineTo(-d.size * 0.45, d.size * d.aspect * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 5. Sparks
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < this.sparks.length; i++) {
      const sp = this.sparks[i];
      const t = sp.life / sp.maxLife;
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = sp.color;
      ctx.lineWidth = sp.width;
      ctx.beginPath();
      ctx.moveTo(sp.px, sp.py);
      ctx.lineTo(sp.x, sp.y);
      ctx.stroke();
    }
    ctx.restore();

    // 6. Scroll-driven high-velocity projectiles
    for (let i = 0; i < this.activeProjectiles.length; i++) {
      const b = this.activeProjectiles[i];
      if (!b || b.progress <= 0 || b.progress >= 1) continue;
      this._drawProjectile(b);
    }
  }

  _drawProjectile({ startX, startY, endX, endY, progress, accent = "#ff3d8b", depthBoost = 1 }) {
    const ctx = this.ctx;
    const x = startX + (endX - startX) * progress;
    const y = startY + (endY - startY) * progress;
    const dx = endX - startX;
    const dy = endY - startY;
    const angle = Math.atan2(dy, dx);

    // Tail lags behind along trajectory
    const tailFrac = Math.min(progress, 0.24);
    const tx = startX + dx * (progress - tailFrac);
    const ty = startY + dy * (progress - tailFrac);

    // Perspective scale curve (larger when close to viewer camera)
    const persp = depthBoost > 1 ? 1 + Math.sin(progress * Math.PI) * (depthBoost - 1) : 1;

    ctx.save();
    ctx.globalCompositeOperation = "screen";

    // Luminous tracer wake
    const trailGrad = ctx.createLinearGradient(tx, ty, x, y);
    trailGrad.addColorStop(0, "rgba(255, 61, 139, 0)");
    trailGrad.addColorStop(0.55, accent);
    trailGrad.addColorStop(1, "#fff8dc");

    ctx.strokeStyle = trailGrad;
    ctx.lineWidth = 3.2 * persp;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(x, y);
    ctx.stroke();

    // Outer heat halo around projectile
    const halo = ctx.createRadialGradient(x, y, 0, x, y, 18 * persp);
    halo.addColorStop(0, "rgba(255, 250, 230, 0.95)");
    halo.addColorStop(0.35, "rgba(255, 138, 61, 0.5)");
    halo.addColorStop(1, "rgba(255, 61, 139, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, 18 * persp, 0, Math.PI * 2);
    ctx.fill();

    // Metallic FMJ bullet slug
    ctx.globalCompositeOperation = "source-over";
    ctx.translate(x, y);
    ctx.rotate(angle);
    const len = 16 * persp;
    const rad = 3.4 * persp;

    const metalGrad = ctx.createLinearGradient(0, -rad, 0, rad);
    metalGrad.addColorStop(0, "#ffe8b3");
    metalGrad.addColorStop(0.45, "#d89b44");
    metalGrad.addColorStop(1, "#5c3912");
    ctx.fillStyle = metalGrad;

    ctx.beginPath();
    ctx.moveTo(-len * 0.55, -rad);
    ctx.lineTo(len * 0.2, -rad);
    ctx.quadraticCurveTo(len * 0.72, 0, len * 0.2, rad);
    ctx.lineTo(-len * 0.55, rad);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}
