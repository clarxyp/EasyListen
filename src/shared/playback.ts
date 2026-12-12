import type { PlaybackRate } from './types'

/**
 * Slow is still meant to be intelligible.
 * `audio` is an HTMLAudioElement playbackRate. `speech` is a SpeechSynthesis utterance rate.
 */
export function playbackSpeed(rate: PlaybackRate): { audio: number; speech: number } {
  if (rate === 'slow') return { audio: 0.72, speech: 0.65 }
  return { audio: 1, speech: 1 }
}

/** Collapse whitespace before sending a sentence to a voice. */
export function normalizeForSpeech(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}
