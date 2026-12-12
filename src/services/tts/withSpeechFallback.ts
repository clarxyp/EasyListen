import type { SpeechRequest } from '@shared/types'
import type { SpeechService } from '@services/contracts'
import { ProviderError } from '@services/errors'

/**
 * Network voices fail closed onto the system voice.
 * A rejected request (empty text, Mandarin in this version) is not retried.
 */
export function withSpeechFallback(primary: SpeechService, fallback: SpeechService): SpeechService {
  return {
    async synthesize(request: SpeechRequest) {
      try {
        return await primary.synthesize(request)
      } catch (error) {
        if (error instanceof ProviderError && error.code === 'rejected') throw error
        return fallback.synthesize(request)
      }
    },
  }
}
