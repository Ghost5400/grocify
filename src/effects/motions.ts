// src/effects/motions.ts
// Looping and one-shot CSS-style motions for Animated views. Skip them all when the
// system asks for reduced motion.

/** About to expire: calm, then a nervous shiver every few seconds. */
export const SHIVER = {
  animationName: {
    '0%': { transform: [{ rotate: '0deg' }] },
    '80%': { transform: [{ rotate: '0deg' }] },
    '83%': { transform: [{ rotate: '-6deg' }] },
    '86%': { transform: [{ rotate: '6deg' }] },
    '89%': { transform: [{ rotate: '-5deg' }] },
    '92%': { transform: [{ rotate: '5deg' }] },
    '96%': { transform: [{ rotate: '-2deg' }] },
    '100%': { transform: [{ rotate: '0deg' }] },
  },
  animationDuration: '3.4s',
  animationIterationCount: 'infinite',
} as const;

/** Past its date: slumped, breathing its last. */
export const SLUMP = {
  animationName: {
    '0%': { transform: [{ rotate: '-7deg' }, { scaleY: 0.92 }] },
    '100%': { transform: [{ rotate: '-4deg' }, { scaleY: 0.96 }] },
  },
  animationDuration: '2s',
  animationIterationCount: 'infinite',
  animationDirection: 'alternate',
} as const;

/** Happy to be noticed. */
export const DANCE = {
  animationName: {
    '0%': { transform: [{ translateY: 0 }, { rotate: '-5deg' }] },
    '25%': { transform: [{ translateY: -9 }, { rotate: '0deg' }] },
    '50%': { transform: [{ translateY: 0 }, { rotate: '5deg' }] },
    '75%': { transform: [{ translateY: -9 }, { rotate: '0deg' }] },
    '100%': { transform: [{ translateY: 0 }, { rotate: '-5deg' }] },
  },
  animationDuration: '0.9s',
  animationIterationCount: 'infinite',
} as const;

export const FLOAT = {
  animationName: {
    '0%': { transform: [{ translateY: 0 }, { rotate: '-2deg' }] },
    '100%': { transform: [{ translateY: -8 }, { rotate: '3deg' }] },
  },
  animationDuration: '1.6s',
  animationIterationCount: 'infinite',
  animationDirection: 'alternate',
  animationTimingFunction: 'ease-in-out',
} as const;

/** "No, not here." */
export const SHAKE = {
  animationName: {
    '0%': { transform: [{ translateX: 0 }] },
    '20%': { transform: [{ translateX: -7 }] },
    '40%': { transform: [{ translateX: 7 }] },
    '60%': { transform: [{ translateX: -5 }] },
    '80%': { transform: [{ translateX: 4 }] },
    '100%': { transform: [{ translateX: 0 }] },
  },
  animationDuration: '0.4s',
} as const;

/** A fluorescent tube catching. */
export function flicker(delayMs: number) {
  return {
    animationName: {
      '0%': { opacity: 0 },
      '18%': { opacity: 0.9 },
      '26%': { opacity: 0.15 },
      '44%': { opacity: 0.8 },
      '52%': { opacity: 0.3 },
      '100%': { opacity: 1 },
    },
    animationDuration: '0.7s',
    animationDelay: `${delayMs}ms`,
    animationFillMode: 'backwards',
  } as const;
}
