/**
 * Singleton background soundtrack controller for "Flower In A Hurricane" (GTA VI).
 * Reuses the early-preloaded #hwi-bgm element in index.html so audio starts
 * buffering before JS executes, eliminates async autoplay race conditions, and
 * unmutes/starts cleanly synced from the intro or first browser gesture.
 */
const BGM_SRC = "/audio/flower-in-a-hurricane.mp3";
const INTRO_VOLUME = 0.28;
const ARENA_VOLUME = 0.42;

class BgmAudioManager {
  constructor() {
    this.audio = null;
    this.isPlaying = false;
    this.userMuted = false;
    this.awaitingGesture = false;
    this.initialized = false;
    this.hasUserGesture = false;
    this.hasEverBeenAudible = false;
    this.introMode = true;
    this.targetVolume = INTRO_VOLUME;
    this.fadeRaf = null;
    this._attemptId = 0;
    this._listenersAttached = false;
    this.listeners = new Set();
    this._onGesture = this._onGesture.bind(this);
  }

  _ensureAudio() {
    if (this.audio || typeof window === "undefined") return this.audio;
    const existing = document.getElementById("hwi-bgm");
    const audio =
      existing instanceof HTMLAudioElement ? existing : new Audio(BGM_SRC);

    audio.loop = true;
    audio.preload = "auto";
    audio.volume = this.targetVolume;

    audio.addEventListener("play", () => this._syncState());
    audio.addEventListener("pause", () => this._syncState());
    audio.addEventListener("volumechange", () => this._syncState());

    this.audio = audio;
    return audio;
  }

  _syncState() {
    const audible = Boolean(this.audio && !this.audio.paused && !this.audio.muted);
    this.isPlaying = audible;
    if (audible) {
      this.hasEverBeenAudible = true;
      this.awaitingGesture = false;
      this._removeGestureListeners();
    }
    this._notify();
  }

  _notify() {
    const state = this.getState();
    this.listeners.forEach((cb) => cb(state));
  }

  getState() {
    return {
      isPlaying: this.isPlaying,
      awaitingGesture: this.awaitingGesture,
      userMuted: this.userMuted,
    };
  }

  subscribe(cb) {
    this.listeners.add(cb);
    cb(this.getState());
    return () => {
      this.listeners.delete(cb);
    };
  }

  _fadeVolumeTo(target, durationMs = 700) {
    this.targetVolume = target;
    if (!this.audio || typeof window === "undefined") return;
    if (this.fadeRaf) cancelAnimationFrame(this.fadeRaf);

    const startVol = this.audio.volume;
    const startTime = performance.now();

    const step = (now) => {
      if (!this.audio) return;
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 2);
      this.audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * eased));
      if (t < 1) {
        this.fadeRaf = requestAnimationFrame(step);
      } else {
        this.fadeRaf = null;
      }
    };

    this.fadeRaf = requestAnimationFrame(step);
  }

  setIntroMode(active) {
    this.introMode = Boolean(active);
    const nextVol = this.introMode ? INTRO_VOLUME : ARENA_VOLUME;
    this._fadeVolumeTo(nextVol, this.introMode ? 400 : 900);
  }

  _addGestureListeners() {
    if (typeof window === "undefined" || this._listenersAttached) return;
    this._listenersAttached = true;
    const events = ["pointerdown", "mousedown", "click", "touchend", "keydown"];
    events.forEach((evt) => {
      window.addEventListener(evt, this._onGesture, { capture: true, passive: true });
    });
  }

  _removeGestureListeners() {
    if (typeof window === "undefined" || !this._listenersAttached) return;
    this._listenersAttached = false;
    const events = ["pointerdown", "mousedown", "click", "touchend", "keydown"];
    events.forEach((evt) => {
      window.removeEventListener(evt, this._onGesture, { capture: true });
    });
  }

  _onGesture(e) {
    if (this.userMuted || this.isPlaying) {
      this._removeGestureListeners();
      return;
    }
    const target = e?.target;
    if (target && typeof target.closest === "function" && target.closest("[data-bgm-toggle]")) {
      return;
    }
    this.unlockFromGesture();
  }

  unlockFromGesture() {
    this.hasUserGesture = true;
    if (this.userMuted) return;
    const audio = this._ensureAudio();
    if (!audio) return;

    const myId = ++this._attemptId;
    if (!this.hasEverBeenAudible) {
      try {
        audio.currentTime = 0;
      } catch {
        // Ignore currentTime reset before metadata loads
      }
    }
    audio.muted = false;
    audio.volume = this.targetVolume;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          if (myId !== this._attemptId) return;
          this._syncState();
        })
        .catch(() => {
          // Keep gesture listeners attached until an activating event succeeds
        });
    } else {
      this._syncState();
    }
  }

  async play() {
    const audio = this._ensureAudio();
    if (!audio) return false;
    this.userMuted = false;
    const myId = ++this._attemptId;

    audio.muted = false;
    audio.volume = this.targetVolume;

    try {
      await audio.play();
      if (myId !== this._attemptId) return false;
      this._syncState();
      return true;
    } catch {
      // Never overwrite audio.muted if a user gesture already unlocked playback
      if (myId !== this._attemptId || this.hasUserGesture || this.userMuted) {
        return false;
      }
      this._addGestureListeners();
      try {
        audio.muted = true;
        await audio.play();
      } catch {
        // Ignore secondary muted pre-roll failure
      }
      if (myId === this._attemptId && !this.hasUserGesture && !this.userMuted) {
        this.isPlaying = false;
        this.awaitingGesture = true;
        this._notify();
      }
      return false;
    }
  }

  pause() {
    this.userMuted = true;
    this.awaitingGesture = false;
    ++this._attemptId;
    this._removeGestureListeners();
    if (this.audio && !this.audio.paused) {
      this.audio.pause();
    }
    this._syncState();
  }

  toggle() {
    this.hasUserGesture = true;
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  initAutoPlay() {
    if (this.initialized || typeof window === "undefined") return;
    this.initialized = true;
    this._addGestureListeners();
    this.play();
  }
}

export const bgmAudio = new BgmAudioManager();
