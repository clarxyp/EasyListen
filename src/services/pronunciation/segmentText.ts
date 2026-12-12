/**
 * Longest-match segmentation over a small glossary.
 * Unknown Chinese runs stay as one span so the word list does not become a character dump.
 * Latin runs are kept so mixed sentences have a place to land in a later version.
 */

export interface TextSpan {
  text: string
  start: number
  end: number
  kind: 'word' | 'text'
}

/** CJK Unified Ideographs plus Extension A. Enough for everyday printed Chinese. */
export function isCjkChar(char: string): boolean {
  return /[\u3400-\u9FFF]/.test(char)
}

export function containsCjk(text: string): boolean {
  return /[\u3400-\u9FFF]/.test(text)
}

export function segmentText(
  text: string,
  glossary: Readonly<Record<string, string>>,
  dictionary: Readonly<Record<string, string>> = {},
): TextSpan[] {
  const spans: TextSpan[] = []
  let index = 0

  while (index < text.length) {
    if (isCjkChar(text[index] ?? '')) {
      const matched = longestMatch(text, index, glossary) ?? longestMatch(text, index, dictionary)
      if (matched) {
        spans.push({ text: matched, start: index, end: index + matched.length, kind: 'word' })
        index += matched.length
        continue
      }

      let end = index + 1
      while (
        end < text.length &&
        isCjkChar(text[end] ?? '') &&
        longestMatch(text, end, glossary) === null &&
        longestMatch(text, end, dictionary) === null
      ) {
        end += 1
      }
      spans.push({ text: text.slice(index, end), start: index, end, kind: 'word' })
      index = end
      continue
    }

    let end = index + 1
    while (end < text.length && !isCjkChar(text[end] ?? '')) end += 1
    const raw = text.slice(index, end)
    const leading = raw.length - raw.trimStart().length
    const trimmed = raw.trim()
    if (trimmed.length > 0 && !isPunctuationOnly(trimmed)) {
      const start = index + leading
      spans.push({ text: trimmed, start, end: start + trimmed.length, kind: 'text' })
    }
    index = end
  }

  return spans
}

const entryBuckets = new WeakMap<object, Map<string, readonly string[]>>()

/** Longest entry at this index. Teaching glossary is checked before the dictionary. */
function longestMatch(text: string, index: number, lexicon: Readonly<Record<string, string>>): string | null {
  const first = text[index]
  if (!first) return null
  for (const entry of entriesStarting(lexicon, first)) {
    if (text.startsWith(entry, index)) return entry
  }
  return null
}

function entriesStarting(lexicon: Readonly<Record<string, string>>, char: string): readonly string[] {
  let buckets = entryBuckets.get(lexicon)
  if (!buckets) {
    const grouped = new Map<string, string[]>()
    for (const key of Object.keys(lexicon)) {
      const first = key[0]
      if (!first) continue
      const list = grouped.get(first)
      if (list) list.push(key)
      else grouped.set(first, [key])
    }
    buckets = new Map()
    for (const [first, list] of grouped) {
      list.sort((a, b) => b.length - a.length || a.localeCompare(b))
      buckets.set(first, list)
    }
    entryBuckets.set(lexicon, buckets)
  }
  return buckets.get(char) ?? []
}

function isPunctuationOnly(text: string): boolean {
  return /^[\s\p{P}\p{S}]+$/u.test(text)
}
