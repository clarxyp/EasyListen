import type { TranslationRequest, TranslationResult } from '@shared/types'
import type { TranslationService } from '@services/contracts'
import { glossFor, phraseFor } from './glossary'

export function createGlossaryTranslation(): TranslationService {
  return {
    latency: 'local',
    async translate(request: TranslationRequest): Promise<TranslationResult> {
      const translation = phraseFor(request.text)
      return {
        translation,
        words: request.words.map((word) => ({
          text: word.text,
          gloss: glossFor(word.text),
        })),
        source: 'glossary',
        notice: null,
      }
    },
  }
}
