import type { AppConfig } from './config'
import type { LessonServices } from './contracts'
import { createPronunciationService } from './pronunciation/createPronunciationService'
import { translateSentence } from './translation/edgeSentence'
import { createGlossaryTranslation } from './translation/glossaryTranslation'
import { createOpenAiTranslation } from './translation/openaiTranslation'

/** Wires pronunciation and translation. Speech is separate because it runs only when the user plays. */
export function createLessonServices(config: Pick<AppConfig, 'openAiApiKey' | 'openAiModel' | 'jyutpingProvider' | 'jyutpingApiUrl' | 'jyutpingApiKey'>): LessonServices {
  const glossary = createGlossaryTranslation()
  const translation = config.openAiApiKey
    ? createOpenAiTranslation({ apiKey: config.openAiApiKey, model: config.openAiModel })
    : glossary

  return {
    pronunciation: createPronunciationService(config),
    translation,
    glossary,
    sentence: { translate: translateSentence },
  }
}
