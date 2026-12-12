import {
  GENERIC_READ_FAILED,
  JYUTPING_FAILED,
  NOTICE_OPENAI_FAILED,
  NOTICE_TRANSLATING,
  NOTICE_TRUNCATED,
  combineNotices,
} from '@shared/messages'
import {
  MAX_CAPTURE_LENGTH,
  type LanguageMode,
  type LessonCard,
  type Pronunciation,
  type TranslationResult,
} from '@shared/types'
import type { LessonServices } from '@services/contracts'
import { ProviderError } from '@services/errors'

export interface ExplainHooks {
  /** Fired before a remote translation returns, so Jyutping can show within the capture budget. */
  onPreview?: (card: LessonCard) => void
}

/**
 * Builds one lesson card.
 * Known sentences never call OpenAI. Unknown sentences show the glossary immediately,
 * then replace the sentence line if a remote translation arrives.
 */
export async function explainText(
  rawText: string,
  services: LessonServices,
  hooks: ExplainHooks = {},
  mode: LanguageMode = 'cantonese',
): Promise<LessonCard> {
  const cleaned = rawText.replace(/[\uFEFF\u200B\u200C\u200D]/g, '').replace(/\r\n/g, '\n').trim()
  if (!cleaned) throw new ProviderError(GENERIC_READ_FAILED, 'rejected')

  let extraNotice: string | null = null
  let text = cleaned
  if (text.length > MAX_CAPTURE_LENGTH) {
    text = text.slice(0, MAX_CAPTURE_LENGTH)
    extraNotice = NOTICE_TRUNCATED
  }

  let pronunciation: Pronunciation
  try {
    pronunciation = await services.pronunciation.pronounce(text)
  } catch (error) {
    if (error instanceof ProviderError) throw error
    throw new ProviderError(JYUTPING_FAILED)
  }

  const request = {
    text,
    mode,
    words: pronunciation.words,
  }
  const local = await services.glossary.translate(request)

  if (local.translation) {
    return assemble(text, mode, pronunciation, local, extraNotice)
  }

  if (services.translation.latency === 'local') {
    return translateWholeSentence(text, mode, pronunciation, local, extraNotice, services, hooks)
  }

  hooks.onPreview?.(
    assemble(
      text,
      mode,
      pronunciation,
      { ...local, translation: null, notice: NOTICE_TRANSLATING },
      extraNotice,
    ),
  )

  try {
    const remote = await services.translation.translate(request)
    const merged: TranslationResult = {
      ...remote,
      words: pronunciation.words.map((word, index) => ({
        text: word.text,
        gloss: remote.words[index]?.gloss ?? local.words[index]?.gloss ?? null,
      })),
    }
    return assemble(text, mode, pronunciation, merged, extraNotice)
  } catch {
    return assemble(
      text,
      mode,
      pronunciation,
      { ...local, notice: NOTICE_OPENAI_FAILED },
      extraNotice,
    )
  }
}

async function translateWholeSentence(
  text: string,
  mode: LanguageMode,
  pronunciation: Pronunciation,
  local: TranslationResult,
  extraNotice: string | null,
  services: LessonServices,
  hooks: ExplainHooks,
): Promise<LessonCard> {
  if (!services.sentence) return assemble(text, mode, pronunciation, local, extraNotice)

  hooks.onPreview?.(
    assemble(text, mode, pronunciation, { ...local, translation: null, notice: NOTICE_TRANSLATING }, extraNotice),
  )

  try {
    const english = (await services.sentence.translate(text)).trim()
    if (!english) return assemble(text, mode, pronunciation, local, extraNotice)
    return assemble(
      text,
      mode,
      pronunciation,
      { ...local, translation: english, source: 'edge', notice: null },
      extraNotice,
    )
  } catch {
    return assemble(text, mode, pronunciation, local, extraNotice)
  }
}

function assemble(
  text: string,
  mode: LanguageMode,
  pronunciation: Pronunciation,
  translation: TranslationResult,
  extraNotice: string | null,
): LessonCard {
  return {
    text,
    mode,
    jyutping: pronunciation.jyutping,
    characters: pronunciation.characters,
    words: pronunciation.words.map((word, index) => ({
      ...word,
      gloss: translation.words[index]?.gloss ?? null,
    })),
    translation: translation.translation,
    translationSource: translation.source,
    notice: combineNotices(extraNotice, translation.notice),
  }
}
