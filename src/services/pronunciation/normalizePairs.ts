/** Accepts the tuple shape and the `{ char, jyutping }` shape used by the optional API. */
export function normalizePairs(value: unknown): Array<[string, string | null]> {
  const list = extractList(value)
  const pairs: Array<[string, string | null]> = []

  for (const item of list) {
    if (Array.isArray(item) && typeof item[0] === 'string') {
      pairs.push([item[0], typeof item[1] === 'string' ? item[1] : null])
      continue
    }
    if (!item || typeof item !== 'object') continue
    const record = item as { char?: unknown; character?: unknown; jyutping?: unknown }
    const char = typeof record.char === 'string' ? record.char : record.character
    if (typeof char !== 'string') continue
    pairs.push([char, typeof record.jyutping === 'string' ? record.jyutping : null])
  }

  return pairs
}

/**
 * Some providers return one reading for a whole word.
 * Split that into characters so alignment can follow the original string.
 * Everyday Chinese is in the BMP, so one code unit is one character.
 */
export function expandPairs(
  pairs: ReadonlyArray<readonly [string, string | null | undefined]>,
): Array<[string, string | null]> {
  const expanded: Array<[string, string | null]> = []
  for (const [text, reading] of pairs) {
    const syllables = typeof reading === 'string' ? reading.split(/\s+/).filter(Boolean) : []
    if (text.length <= 1) {
      expanded.push([text, syllables[0] ?? null])
      continue
    }
    for (let index = 0; index < text.length; index += 1) {
      expanded.push([text[index] ?? '', syllables[index] ?? null])
    }
  }
  return expanded
}

function extractList(value: unknown): unknown[] {
  if (Array.isArray(value)) return value
  if (!value || typeof value !== 'object') return []
  const record = value as { characters?: unknown; pairs?: unknown; result?: unknown }
  if (Array.isArray(record.characters)) return record.characters
  if (Array.isArray(record.pairs)) return record.pairs
  if (Array.isArray(record.result)) return record.result
  return []
}
