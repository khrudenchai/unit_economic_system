// Web Audio API Sound Engine — zero external audio files

let audioCtx: AudioContext | null = null;
let isMuted = false;

type AudioCtxConstructor = typeof AudioContext;

function getAudioContextConstructor(): AudioCtxConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: AudioCtxConstructor;
    webkitAudioContext?: AudioCtxConstructor;
  };
  return win.AudioContext || win.webkitAudioContext || null;
}

export async function ensureAudioContext(): Promise<AudioContext | null> {
  const Ctor = getAudioContextConstructor();
  if (!Ctor) return null;

  if (!audioCtx) {
    audioCtx = new Ctor();
  }

  if (audioCtx.state === 'suspended') {
    try {
      await audioCtx.resume();
    } catch {
      // Ignore resume errors prior to user gesture
    }
  }

  return audioCtx;
}

export function setSoundMuted(muted: boolean): void {
  isMuted = muted;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('s22103_sound_muted', muted ? '1' : '0');
    } catch {
      // Ignore storage quota errors
    }
  }
}

export function getSoundMuted(): boolean {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem('s22103_sound_muted');
      if (saved === '1') {
        isMuted = true;
      }
    } catch {
      // Ignore
    }
  }
  return isMuted;
}

// Unlock audio on early mobile/desktop interactions
export function initAudioUnlock(): () => void {
  if (typeof window === 'undefined') return () => {};
  const unlock = () => {
    void ensureAudioContext();
  };
  window.addEventListener('pointerdown', unlock, { passive: true, once: true });
  window.addEventListener('keydown', unlock, { passive: true, once: true });
  return () => {
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
  };
}

/**
 * เสียงวิงซ์ (Sparkle/Chime) โทนสูงใส ไล่ระดับเสียงขึ้นสดใส ความยาว ~0.5 วินาที
 */
export async function playCorrectSound(): Promise<void> {
  if (isMuted) return;
  const ctx = await ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Bright major-9th ascending sparkle arpeggio: C6 -> E6 -> G6 -> B6 -> D7
  const notes = [1046.5, 1318.51, 1567.98, 1975.53, 2349.32];
  const step = 0.065;

  notes.forEach((freq, idx) => {
    const start = now + idx * step;
    const duration = idx === notes.length - 1 ? 0.28 : 0.16;

    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const harmonicGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    // Subtle bell overtone
    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.14, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    harmonicGain.gain.setValueAtTime(0.0001, start);
    harmonicGain.gain.exponentialRampToValueAtTime(0.035, start + 0.01);
    harmonicGain.gain.exponentialRampToValueAtTime(0.0001, start + duration * 0.7);

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    gain.connect(ctx.destination);
    harmonicGain.connect(ctx.destination);

    osc.start(start);
    harmonic.start(start);
    osc.stop(start + duration + 0.02);
    harmonic.stop(start + duration + 0.02);
  });
}

/**
 * เสียงทุ้มสั้นๆ นุ่มๆ แบบซอฟต์ๆ ความยาว ~0.25 วินาที ไม่แหลมบาดหู
 */
export async function playWrongSound(): Promise<void> {
  if (isMuted) return;
  const ctx = await ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const duration = 0.24;

  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(165, now + duration);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(480, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.16, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/**
 * เสียงคลิกเบาๆ นุ่มนวลสำหรับการเปลี่ยนสเต็ปหรือพลิกการ์ด
 */
export async function playTapSound(): Promise<void> {
  if (isMuted) return;
  const ctx = await ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(640, now);
  osc.frequency.exponentialRampToValueAtTime(820, now + 0.05);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.045, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.07);
}
