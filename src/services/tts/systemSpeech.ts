import { MANDARIN_UNAVAILABLE, NOTHING_TO_PLAY } from '@shared/messages'
import { normalizeForSpeech } from '@shared/playback'
import type { SpeechClip, SpeechRequest } from '@shared/types'
import type { SpeechService } from '@services/contracts'
import { ProviderError } from '@services/errors'

/** Asks the renderer to speak with the operating system voice. No audio bytes leave the machine. */
export function createSystemSpeech(): SpeechService {
  return {
    async synthesize(request: SpeechRequest): Promise<SpeechClip> {
      assertCanSpeak(request)
      return {
        kind: 'system',
        lang: 'zh-HK',
        text: normalizeForSpeech(request.text),
      }
    },
  }
}

export function assertCanSpeak(request: SpeechRequest): string {
  if (request.mode === 'mandarin') {
    throw new ProviderError(MANDARIN_UNAVAILABLE, 'rejected')
  }
  const text = normalizeForSpeech(request.text)
  if (!text) throw new ProviderError(NOTHING_TO_PLAY, 'rejected')
  return text
}
