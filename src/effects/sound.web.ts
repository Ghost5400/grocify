// src/effects/sound.web.ts
// Every sound is synthesised on the spot: no audio files to download or license.
// Browsers only allow audio after a click or key press, so the context starts lazily.

import type { SoundName } from './sound';

const PENTATONIC = [0, 2, 4, 7, 9];
const MIN_GAP_MS = 35;

let context: AudioContext | null = null;
let output: GainNode | null = null;
let muted = false;
const lastPlayed = new Map<SoundName, number>();

function getContext(): AudioContext | null {
  if (typeof window === 'undefined' || !window.AudioContext) return null;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return null;
  if (!context) {
    context = new AudioContext();
    const limiter = context.createDynamicsCompressor();
    output = context.createGain();
    output.gain.value = 0.55;
    output.connect(limiter).connect(context.destination);

    // A touch of kitchen: a short, soft room echo
    const room = context.createConvolver();
    room.buffer = createRoom(context);
    const send = context.createGain();
    send.gain.value = 0.16;
    output.connect(send).connect(room).connect(limiter);
  }
  if (context.state === 'suspended') context.resume().catch(() => {});
  return context;
}

function createRoom(ctx: AudioContext): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * 0.7);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3.2;
    }
  }
  return buffer;
}

interface Envelope {
  at?: number; // seconds from now
  length: number;
  volume: number;
  attack?: number;
}

function envelope(ctx: AudioContext, { at = 0, length, volume, attack = 0.004 }: Envelope) {
  const start = ctx.currentTime + at;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  gain.connect(output!);
  return { gain, start, stop: start + length + 0.02 };
}

function tone(
  ctx: AudioContext,
  from: number,
  to: number,
  options: Envelope & { type?: OscillatorType }
) {
  const { gain, start, stop } = envelope(ctx, options);
  const oscillator = ctx.createOscillator();
  oscillator.type = options.type ?? 'sine';
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + options.length);
  oscillator.connect(gain);
  oscillator.start(start);
  oscillator.stop(stop);
}

let noiseBuffer: AudioBuffer | null = null;

function noise(
  ctx: AudioContext,
  filter: BiquadFilterType,
  from: number,
  to: number,
  options: Envelope & { q?: number }
) {
  if (!noiseBuffer) {
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  }
  const { gain, start, stop } = envelope(ctx, options);
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer;
  source.loop = true;
  const biquad = ctx.createBiquadFilter();
  biquad.type = filter;
  biquad.Q.value = options.q ?? 1;
  biquad.frequency.setValueAtTime(from, start);
  biquad.frequency.exponentialRampToValueAtTime(to, start + options.length);
  source.connect(biquad).connect(gain);
  source.start(start, Math.random() * 0.5);
  source.stop(stop);
}

/** Struck glass or metal: a fundamental with quieter, faster overtones. */
function bell(ctx: AudioContext, frequency: number, options: Envelope) {
  tone(ctx, frequency, frequency, options);
  tone(ctx, frequency * 2.76, frequency * 2.76, {
    ...options,
    length: options.length * 0.5,
    volume: options.volume * 0.35,
  });
}

function scale(base: number, step: number): number {
  const octave = Math.floor(step / PENTATONIC.length);
  const degree = ((step % PENTATONIC.length) + PENTATONIC.length) % PENTATONIC.length;
  return base * 2 ** (octave + PENTATONIC[degree]! / 12);
}

const SOUNDS: Record<SoundName, (ctx: AudioContext, step: number) => void> = {
  tap: (ctx) => {
    tone(ctx, 540, 360, { length: 0.07, volume: 0.16 });
    noise(ctx, 'highpass', 3000, 3000, { length: 0.02, volume: 0.04 });
  },
  tick: (ctx, step) => {
    tone(ctx, scale(392, step), scale(392, step), { length: 0.12, volume: 0.2, type: 'triangle' });
  },
  // A soft marimba bar, so the shelves can be played
  note: (ctx, step) => {
    const f = scale(262, step);
    tone(ctx, f, f, { length: 0.5, volume: 0.3 });
    tone(ctx, f * 4, f * 4, { length: 0.12, volume: 0.09 });
  },
  open: (ctx) => {
    // The seal lets go, the door sweeps past, bottles rattle, the light comes on
    noise(ctx, 'bandpass', 260, 1500, { length: 0.16, volume: 0.5, q: 1.4 });
    tone(ctx, 130, 60, { length: 0.18, volume: 0.5 });
    noise(ctx, 'bandpass', 300, 900, { at: 0.12, length: 0.85, volume: 0.14, attack: 0.35 });
    [0.62, 0.7, 0.81, 0.97].forEach((at, i) =>
      bell(ctx, 2300 + ((i * 370) % 900), { at, length: 0.16, volume: 0.05 })
    );
    bell(ctx, 1047, { at: 0.55, length: 0.9, volume: 0.1 });
    bell(ctx, 1568, { at: 0.66, length: 1, volume: 0.09 });
    tone(ctx, 98, 98, { at: 0.5, length: 1.3, volume: 0.05, attack: 0.4, type: 'triangle' });
  },
  close: (ctx) => {
    noise(ctx, 'bandpass', 900, 280, { length: 0.8, volume: 0.13, attack: 0.3 });
    tone(ctx, 105, 42, { at: 0.95, length: 0.3, volume: 0.8 });
    noise(ctx, 'lowpass', 420, 120, { at: 0.95, length: 0.16, volume: 0.55 });
    [1.0, 1.08].forEach((at) => bell(ctx, 2600, { at, length: 0.12, volume: 0.035 }));
  },
  land: (ctx, step) => {
    tone(ctx, 190, 95, { length: 0.1, volume: 0.32 });
    bell(ctx, scale(1568, step), { at: 0.01, length: 0.28, volume: 0.09 });
  },
  whoosh: (ctx) => {
    noise(ctx, 'bandpass', 420, 2100, { length: 0.38, volume: 0.17, attack: 0.16 });
  },
  munch: (ctx) => {
    [0.1, 0.34, 0.58].forEach((at, i) => {
      noise(ctx, 'bandpass', 1500 - i * 250, 620, { at, length: 0.1, volume: 0.55, q: 1.2 });
      noise(ctx, 'highpass', 3200, 2400, { at: at + 0.015, length: 0.05, volume: 0.14 });
      tone(ctx, 230 - i * 20, 130, { at, length: 0.08, volume: 0.22 });
    });
    [0, 2, 4].forEach((step, i) =>
      bell(ctx, scale(784, step), { at: 0.78 + i * 0.08, length: 0.5, volume: 0.1 })
    );
  },
  toss: (ctx) => {
    noise(ctx, 'bandpass', 500, 2400, { length: 0.45, volume: 0.18, attack: 0.18 });
    // Lands in a metal bin, then the lid claps shut
    [0.72, 0.86].forEach((at, i) => {
      [310, 497, 811, 1210].forEach((f) =>
        tone(ctx, f, f * 0.98, { at, length: 0.26 - i * 0.1, volume: 0.075, type: 'triangle' })
      );
      noise(ctx, 'bandpass', 900, 500, { at, length: 0.07, volume: 0.32 });
    });
  },
  undo: (ctx) => {
    tone(ctx, 260, 780, { length: 0.24, volume: 0.2 });
    bell(ctx, 1568, { at: 0.2, length: 0.3, volume: 0.08 });
  },
  save: (ctx) => {
    bell(ctx, 784, { length: 0.35, volume: 0.15 });
    bell(ctx, 1175, { at: 0.09, length: 0.5, volume: 0.15 });
  },
  // Bristles: two quick, dry strokes
  brush: (ctx) => {
    [0, 0.13].forEach((at) =>
      noise(ctx, 'bandpass', 2600, 1300, {
        at,
        length: 0.24,
        volume: 0.09,
        attack: 0.07,
        q: 0.7,
      })
    );
  },
  magnet: (ctx) => {
    tone(ctx, 1300, 850, { length: 0.04, volume: 0.26 });
    noise(ctx, 'highpass', 2500, 2500, { length: 0.02, volume: 0.16 });
  },
  sad: (ctx) => {
    tone(ctx, 330, 294, { length: 0.2, volume: 0.17, type: 'triangle' });
    tone(ctx, 262, 208, { at: 0.17, length: 0.36, volume: 0.17, type: 'triangle' });
  },
  fanfare: (ctx) => {
    [0, 2, 3, 5, 7, 10].forEach((step, i) =>
      bell(ctx, scale(523, step), { at: i * 0.085, length: 0.7, volume: 0.15 })
    );
    noise(ctx, 'highpass', 6000, 9000, { at: 0.4, length: 0.8, volume: 0.03, attack: 0.1 });
  },
  squeak: (ctx) => {
    [0, 0.09, 0.2].forEach((at) => tone(ctx, 2300, 3100, { at, length: 0.06, volume: 0.06 }));
  },
};

export function playSound(name: SoundName, step = 0): void {
  if (muted) return;
  const now = Date.now();
  if (now - (lastPlayed.get(name) ?? 0) < MIN_GAP_MS) return;
  lastPlayed.set(name, now);
  const ctx = getContext();
  if (ctx) SOUNDS[name](ctx, step);
}

export function setMuted(value: boolean): void {
  muted = value;
}
