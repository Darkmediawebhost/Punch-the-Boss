import { CalmSoundId, HitActionType, LanguageCode, ToyPropId, VoiceFilterId } from '../types/app';
import { LANGUAGES } from '../i18n/translations';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => undefined);
  }
  return sharedAudioCtx;
}

export function playComicSfx(action: HitActionType, muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (action === 'slap') {
    // Crisp comic whip-slap noise burst + high pop
    const bufferSize = ctx.sampleRate * 0.12;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.setValueAtTime(1.8, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    return;
  }

  if (action === 'punch') {
    // Bouncy cartoon thud + boing spring
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.18);
    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
    return;
  }

  if (action === 'squish') {
    // Classic rubbery BOING!
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.28);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.34);
    return;
  }

  if (action === 'spin') {
    // Cartoon WHOOSH + dizzy warble
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.linearRampToValueAtTime(680, now + 0.35);

    lfo.frequency.setValueAtTime(18, now);
    lfoGain.gain.setValueAtTime(45, now);

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.42);
    lfo.stop(now + 0.42);
    return;
  }

  // sticker / POP!
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(320, now);
  osc.frequency.exponentialRampToValueAtTime(920, now + 0.08);
  gain.gain.setValueAtTime(0.35, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.11);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.12);
}

export function playGamePropSfx(
  prop: ToyPropId,
  action: HitActionType,
  isCritical = false,
  muted = false
): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playComicSfx(action, muted);
  const now = ctx.currentTime;

  if (prop === 'rubber_duck' || prop === 'squeaky_hammer') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = prop === 'rubber_duck' ? 780 : 540;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.06);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, now + 0.16);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  } else if (prop === 'feather') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.12);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  if (isCritical) {
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.04);
      gain.gain.setValueAtTime(0.18, now + i * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.005, now + i * 0.04 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.17);
    });
  }
}

export function playVictoryFanfare(muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.09);
    gain.gain.setValueAtTime(0.22, now + i * 0.09);
    gain.gain.exponentialRampToValueAtTime(0.005, now + i * 0.09 + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.09);
    osc.stop(now + i * 0.09 + 0.3);
  });
}

export function playCharacterLine(params: {
  text: string;
  language: LanguageCode;
  filter: VoiceFilterId;
  recordedAudioDataUrl?: string;
  voiceMode: 'recorded' | 'tts';
  muted?: boolean;
}): void {
  if (params.muted) return;

  if (params.voiceMode === 'recorded' && params.recordedAudioDataUrl) {
    const audio = new Audio(params.recordedAudioDataUrl);
    if (params.filter === 'chipmunk') audio.playbackRate = 1.45;
    if (params.filter === 'booming') audio.playbackRate = 0.78;
    if (params.filter === 'squeaky') audio.playbackRate = 1.6;
    audio.play().catch(() => undefined);
    return;
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(params.text);
    const meta = LANGUAGES.find((l) => l.code === params.language);
    if (meta) {
      utter.lang = meta.speechLocale;
    }
    if (params.filter === 'chipmunk') {
      utter.pitch = 1.85;
      utter.rate = 1.25;
    } else if (params.filter === 'booming') {
      utter.pitch = 0.55;
      utter.rate = 0.88;
    } else if (params.filter === 'squeaky') {
      utter.pitch = 1.95;
      utter.rate = 1.35;
    } else {
      utter.pitch = 1.1;
      utter.rate = 1.02;
    }
    window.speechSynthesis.speak(utter);
  } catch {
    // Graceful no-op if speechSynthesis unavailable
  }
}

export class CalmSoundscapePlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private intervalIds: number[] = [];
  private isPlaying = false;

  public start(soundId: CalmSoundId, volume: number): void {
    this.stopImmediate();
    const ctx = getAudioContext();
    if (!ctx) return;

    this.ctx = ctx;
    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(Math.max(0.02, volume), ctx.currentTime + 1.2);
    this.masterGain.connect(ctx.destination);
    this.isPlaying = true;

    if (soundId === 'singing_bowl') {
      this.setupSingingBowl(ctx, this.masterGain);
    } else if (soundId === 'temple_bells') {
      this.setupTempleBells(ctx, this.masterGain);
    } else if (soundId === 'ocean') {
      this.setupOceanWaves(ctx, this.masterGain);
    } else if (soundId === 'birdsong') {
      this.setupBirdsong(ctx, this.masterGain);
    } else {
      this.setupInstrumental(ctx, this.masterGain);
    }
  }

  public setVolume(volume: number): void {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    this.masterGain.gain.setTargetAtTime(Math.max(0.001, volume), this.ctx.currentTime, 0.15);
  }

  public fadeOutAndStop(durationSec = 2.2): Promise<void> {
    return new Promise((resolve) => {
      if (!this.ctx || !this.masterGain || !this.isPlaying) {
        this.stopImmediate();
        resolve();
        return;
      }
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + durationSec);
      window.setTimeout(() => {
        this.stopImmediate();
        resolve();
      }, durationSec * 1000);
    });
  }

  public stopImmediate(): void {
    this.isPlaying = false;
    for (const id of this.intervalIds) {
      window.clearInterval(id);
    }
    this.intervalIds = [];
    for (const node of this.activeNodes) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // ignore already stopped
      }
    }
    this.activeNodes = [];
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // ignore
      }
      this.masterGain = null;
    }
  }

  private setupSingingBowl(ctx: AudioContext, dest: GainNode): void {
    const freqs = [174, 348, 522.8];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const g = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, ctx.currentTime);
      g.gain.setValueAtTime(0.16 / (idx + 1), ctx.currentTime);

      lfo.frequency.setValueAtTime(0.2 + idx * 0.08, ctx.currentTime);
      lfoGain.gain.setValueAtTime(0.04, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(g.gain);

      osc.connect(g);
      g.connect(dest);
      osc.start();
      lfo.start();
      this.activeNodes.push(osc, lfo, lfoGain, g);
    });
  }

  private setupTempleBells(ctx: AudioContext, dest: GainNode): void {
    const chime = () => {
      if (!this.isPlaying) return;
      const now = ctx.currentTime;
      const base = [432, 648, 864][Math.floor(Math.random() * 3)];
      [base, base * 1.5, base * 2.41].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.14 / (i + 1), now);
        g.gain.exponentialRampToValueAtTime(0.0005, now + 3.8);
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + 3.9);
      });
    };
    chime();
    const id = window.setInterval(chime, 3400);
    this.intervalIds.push(id);
  }

  private setupOceanWaves(ctx: AudioContext, dest: GainNode): void {
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.8;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, ctx.currentTime);

    const waveGain = ctx.createGain();
    waveGain.gain.setValueAtTime(0.28, ctx.currentTime);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(0.11, ctx.currentTime);
    lfoGain.gain.setValueAtTime(0.2, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(waveGain.gain);

    noise.connect(filter);
    filter.connect(waveGain);
    waveGain.connect(dest);
    noise.start();
    lfo.start();
    this.activeNodes.push(noise, filter, waveGain, lfo, lfoGain);
  }

  private setupBirdsong(ctx: AudioContext, dest: GainNode): void {
    // Soft breeze + gentle chirps
    const notes = [1046.5, 1174.7, 1318.5, 1567.9, 1760];
    const chirp = () => {
      if (!this.isPlaying) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const startFreq = notes[Math.floor(Math.random() * notes.length)];
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(startFreq * 1.28, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(startFreq * 0.96, now + 0.18);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);
      osc.connect(g);
      g.connect(dest);
      osc.start(now);
      osc.stop(now + 0.25);
    };
    chirp();
    const id = window.setInterval(chirp, 1600);
    this.intervalIds.push(id);
  }

  private setupInstrumental(ctx: AudioContext, dest: GainNode): void {
    const chords = [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ];
    let step = 0;
    const playChord = () => {
      if (!this.isPlaying) return;
      const now = ctx.currentTime;
      const chord = chords[step % chords.length];
      step += 1;
      chord.forEach((f) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.075, now + 0.8);
        g.gain.linearRampToValueAtTime(0.001, now + 3.8);
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + 3.9);
      });
    };
    playChord();
    const id = window.setInterval(playChord, 3800);
    this.intervalIds.push(id);
  }
}
