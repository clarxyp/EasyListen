import type { Pronunciation } from '@shared/types'
import type { AppConfig } from '@services/config'
import type { PronunciationService } from '@services/contracts'
import { CEDICT } from '@services/translation/cedict'
import { GLOSSARY } from '@services/translation/glossary'
import { readingsLookAligned } from './alignReadings'
import { fetchJyutpingPairs } from './apiJyutping'
import { localJyutpingPairs } from './localJyutping'
import { pronounceFromPairs } from './pronounceFromPairs'

/** Local readings by default. An API result is kept only when it covers the Chinese characters. */
export function createPronunciationService(config: Pick<AppConfig, 'jyutpingProvider' | 'jyutpingApiUrl' | 'jyutpingApiKey'>): PronunciationService {
  return {
    async pronounce(text: string): Promise<Pronunciation> {
      if (config.jyutpingProvider === 'api' && config.jyutpingApiUrl) {
        try {
          const pairs = await fetchJyutpingPairs(text, config.jyutpingApiUrl, config.jyutpingApiKey)
          const pronunciation = pronounceFromPairs(text, pairs, GLOSSARY, CEDICT)
          if (readingsLookAligned(text, pronunciation.characters)) return pronunciation
        } catch {
          // The local dictionary is the fallback. The popup still gets a reading.
        }
      }
      const pairs = await localJyutpingPairs(text)
      return pronounceFromPairs(text, pairs, GLOSSARY, CEDICT)
    },
  }
}
