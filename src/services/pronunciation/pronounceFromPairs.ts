import type { Pronunciation, PronunciationWord } from '@shared/types'
import { alignReadings } from './alignReadings'
import { expandPairs } from './normalizePairs'
import { segmentText, type TextSpan } from './segmentText'

/**
 * Turns character readings plus glossary spans into the line shown under the sentence.
 * Syllables inside a word are single-spaced. Latin chunks are kept as written.
 */
export function pronounceFromPairs(
  text: string,
  pairs: ReadonlyArray<readonly [string, string | null | undefined]>,
  glossary: Readonly<Record<string, string>>,
  dictionary: Readonly<Record<string, string>> = {},
): Pronunciation {
  const characters = alignReadings(text, expandPairs(pairs))
  const spans = segmentText(text, glossary, dictionary)
  const words = spans.map((span) => toWord(characters, span))
  const jyutping = words
    .map((word) => spokenForm(word))
    .filter((part) => part.length > 0)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()

  return { jyutping, characters, words }
}

function toWord(characters: Pronunciation['characters'], span: TextSpan): PronunciationWord {
  const jyutping = characters
    .slice(span.start, span.end)
    .map((item) => item.jyutping)
    .filter((syllable): syllable is string => Boolean(syllable))
    .join(' ')

  return { text: span.text, start: span.start, end: span.end, jyutping }
}

function spokenForm(word: PronunciationWord): string {
  if (word.jyutping) return word.jyutping
  if (/[A-Za-z0-9]/.test(word.text)) return word.text
  return ''
}
