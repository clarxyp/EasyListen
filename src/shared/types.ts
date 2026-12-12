/**
 * Domain types shared by the main process, the popup, and tests.
 * Character indexes are kept so a later version can highlight the spoken syllable
 * without changing the card shape. This version does not highlight.
 */

export type LanguageMode = 'cantonese' | 'mandarin'

export type PlaybackRate = 'normal' | 'slow'

export type TranslationSource = 'glossary' | 'openai' | 'edge'

export type PopupPhase = 'empty' | 'loading' | 'ready' | 'error'

export interface Point {
  x: number
  y: number
}

/** One written character and its reading. `jyutping` is null for punctuation and Latin text. */
export interface CharacterReading {
  index: number
  char: string
  jyutping: string | null
}

/** A word span. `start` and `end` are indexes into the original JavaScript string. */
export interface PronunciationWord {
  text: string
  start: number
  end: number
  jyutping: string
}

export interface LessonWord extends PronunciationWord {
  gloss: string | null
}

export interface LessonCard {
  text: string
  mode: LanguageMode
  jyutping: string
  characters: CharacterReading[]
  words: LessonWord[]
  translation: string | null
  translationSource: TranslationSource
  notice: string | null
}

export interface Pronunciation {
  jyutping: string
  characters: CharacterReading[]
  words: PronunciationWord[]
}

export interface TranslationWord {
  text: string
  gloss: string | null
}

export interface TranslationRequest {
  text: string
  mode: LanguageMode
  words: PronunciationWord[]
}

export interface TranslationResult {
  translation: string | null
  words: TranslationWord[]
  source: TranslationSource
  notice: string | null
}

export interface SpeechRequest {
  text: string
  mode: LanguageMode
}

/** Audio the renderer can play. `system` means the page should use speechSynthesis. */
export type SpeechClip =
  | { kind: 'buffer'; mimeType: string; base64: string }
  | { kind: 'segments'; mimeType: string; parts: string[] }
  | { kind: 'system'; lang: string; text: string }

export const MAX_CAPTURE_LENGTH = 2000
