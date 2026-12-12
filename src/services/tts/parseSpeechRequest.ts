import { NOTHING_TO_PLAY } from '@shared/messages'
import { MAX_CAPTURE_LENGTH, type SpeechRequest } from '@shared/types'
import { ProviderError } from '@services/errors'

/** Validates the payload from the popup before it reaches a voice provider. */
export function parseSpeechRequest(payload: unknown): SpeechRequest {
  if (!payload || typeof payload !== 'object') {
    throw new ProviderError(NOTHING_TO_PLAY, 'rejected')
  }
  const record = payload as { text?: unknown; mode?: unknown }
  if (typeof record.text !== 'string' || record.text.trim().length === 0) {
    throw new ProviderError(NOTHING_TO_PLAY, 'rejected')
  }
  if (record.mode !== 'cantonese' && record.mode !== 'mandarin') {
    throw new ProviderError('Unknown language mode.', 'rejected')
  }
  return {
    text: record.text.trim().slice(0, MAX_CAPTURE_LENGTH),
    mode: record.mode,
  }
}
