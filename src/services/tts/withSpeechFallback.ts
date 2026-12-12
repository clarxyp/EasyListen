import type { SpeechRequest } from '@shared/types'
import type { SpeechService } from '@services/contracts'
import { ProviderError } from '@services/errors'

/**
 * Network voices fall back to the system voice when they fail.
 * A rejected request is not retried. A Cantonese timeout plays nothing.
 */
export function withSpeechFallback(primary: SpeechService, fallback: SpeechService): SpeechService {
  return {
    async synthesize(request: SpeechRequest) {
      try {
        return await primary.synthesize(request)
      } catch (error) {
        if (error instanceof ProviderError && (error.code === 'rejected' || error.code === 'timeout')) {
          throw error
        }
        return fallback.synthesize(request)
      }
    },
  }
}
