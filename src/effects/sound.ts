// src/effects/sound.ts
// Native builds stay quiet and rely on haptics; browsers use sound.web.ts.

export type SoundName =
  | 'tap'
  | 'tick'
  | 'note'
  | 'open'
  | 'close'
  | 'land'
  | 'whoosh'
  | 'munch'
  | 'toss'
  | 'undo'
  | 'save'
  | 'brush'
  | 'magnet'
  | 'sad'
  | 'fanfare'
  | 'squeak';

/** `step` shifts the pitch in scale steps, for sounds that count or play a tune. */
export function playSound(_name: SoundName, _step = 0): void {}

export function setMuted(_muted: boolean): void {}
