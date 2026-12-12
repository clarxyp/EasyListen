export interface ParsedTranslation {
  translation: string
  /** Null when the model did not return one gloss per word. Callers keep the glossary glosses. */
  glosses: Array<string | null> | null
}

/** Pulls the JSON object the translation prompt asked for. Throws if the sentence is missing. */
export function parseTranslationContent(content: string, wordCount: number): ParsedTranslation {
  const cleaned = content
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim()

  const parsed: unknown = JSON.parse(cleaned)
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Translation payload was not an object.')
  }

  const record = parsed as { translation?: unknown; glosses?: unknown }
  if (typeof record.translation !== 'string' || record.translation.trim().length === 0) {
    throw new Error('Translation payload was missing a sentence.')
  }

  const glosses = Array.isArray(record.glosses) ? record.glosses : null
  if (!glosses || glosses.length !== wordCount) {
    return { translation: record.translation.trim(), glosses: null }
  }

  return {
    translation: record.translation.trim(),
    glosses: glosses.map((gloss) => (typeof gloss === 'string' && gloss.trim() ? gloss.trim() : null)),
  }
}
