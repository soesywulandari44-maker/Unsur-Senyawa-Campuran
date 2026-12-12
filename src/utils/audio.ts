/**
 * Efek suara retro ringan berbasis Web Audio API (tanpa file audio eksternal).
 * Aman jika browser memblokir AudioContext atau pengguna memilih mode bisu.
 */

class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.08,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + delay;
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    } catch {
      // Abaikan jika audio gagal diputar pada perangkat terbatas
    }
  }

  click() {
    this.playTone(520, 0.05, 'square', 0.03);
  }

  correct() {
    this.playTone(523.25, 0.11, 'triangle', 0.09, 0);
    this.playTone(659.25, 0.11, 'triangle', 0.09, 0.08);
    this.playTone(783.99, 0.18, 'triangle', 0.1, 0.16);
  }

  streak() {
    this.playTone(587.33, 0.09, 'square', 0.05, 0);
    this.playTone(783.99, 0.09, 'square', 0.05, 0.07);
    this.playTone(987.77, 0.11, 'square', 0.05, 0.14);
    this.playTone(1174.66, 0.22, 'triangle', 0.09, 0.21);
  }

  wrong() {
    this.playTone(280, 0.14, 'sawtooth', 0.05, 0);
    this.playTone(210, 0.22, 'sawtooth', 0.05, 0.12);
  }

  waterPour() {
    const notes = [440, 494, 587, 523, 659, 587, 740];
    notes.forEach((n, i) => {
      this.playTone(n, 0.08, 'sine', 0.045, i * 0.075);
    });
  }

  levelUp() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5];
    fanfare.forEach((n, i) => {
      this.playTone(n, i === fanfare.length - 1 ? 0.36 : 0.12, 'triangle', 0.1, i * 0.1);
    });
  }

  badge() {
    this.playTone(659.25, 0.1, 'square', 0.045, 0);
    this.playTone(880, 0.1, 'square', 0.045, 0.09);
    this.playTone(1318.5, 0.28, 'triangle', 0.09, 0.18);
  }
}

export const soundFX = new RetroSoundEngine();

const BGM_SRC =
  '/assets/aistudio/Shakira_-_Waka_Waka__This_Time_For_Africa___Lyrics__35ecfe27.mp3';

/** Pemutar musik latar (looping) selama misi berlangsung */
class BackgroundMusicPlayer {
  private audio: HTMLAudioElement | null = null;
  private muted = false;
  private active = false;
  private readonly targetVolume = 0.34;

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audio) {
      const el = new Audio(BGM_SRC);
      el.loop = true;
      el.preload = 'auto';
      el.volume = this.targetVolume;
      el.muted = this.muted;
      this.audio = el;
    }
    return this.audio;
  }

  start() {
    this.active = true;
    const audio = this.ensureAudio();
    if (!audio || this.muted) return;
    audio.loop = true;
    audio.volume = this.targetVolume;
    if (audio.paused) {
      audio.play().catch(() => {
        // Browser membatasi autoplay sebelum interaksi pengguna
      });
    }
  }

  stop(resetPosition = false) {
    this.active = false;
    if (!this.audio) return;
    if (!this.audio.paused) {
      this.audio.pause();
    }
    if (resetPosition) {
      try {
        this.audio.currentTime = 0;
      } catch {
        // Abaikan jika metadata audio belum dimuat
      }
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (!this.audio) {
      if (!muted && this.active) {
        this.start();
      }
      return;
    }
    this.audio.muted = muted;
    if (muted) {
      if (!this.audio.paused) {
        this.audio.pause();
      }
    } else if (this.active && this.audio.paused) {
      this.audio.play().catch(() => {
        // Abaikan jika belum ada gesture
      });
    }
  }
}

export const bgmPlayer = new BackgroundMusicPlayer();

