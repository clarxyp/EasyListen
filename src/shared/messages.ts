/** User-facing copy. Tests lock these strings so a failure state cannot turn into a guessed translation. */

export const NOTICE_OPENAI_FAILED =
  'Could not reach OpenAI. Showing the built-in glossary instead.'

export const NOTICE_TRANSLATING = 'Translating the sentence…'

export const NOTICE_TRUNCATED = 'Showing the first 2,000 characters.'

export const EMPTY_SELECTION_MESSAGE =
  'Highlight Chinese text, then press the shortcut.'

export const CAPTURE_FAILED_MESSAGE =
  'Could not read the highlighted text. Click the app that contains the text and try the shortcut again.'

export const GENERIC_READ_FAILED = 'Something went wrong while reading that text.'

export const MANDARIN_UNAVAILABLE = 'Mandarin playback is not in this version.'

export const NOTHING_TO_PLAY = 'Nothing to play.'

export const PLAYBACK_FAILED = 'Could not play that sentence.'

export const CANTONESE_VOICE_TIMEOUT =
  'Cantonese voice timed out. Showing the pronunciation and translation only.'

export const JYUTPING_FAILED = 'Could not build a Cantonese reading for that text.'

export function combineNotices(...parts: Array<string | null | undefined>): string | null {
  const text = parts.filter((part): part is string => Boolean(part && part.trim())).join(' ')
  return text.length > 0 ? text : null
}
