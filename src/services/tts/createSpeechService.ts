import type { AppConfig } from '@services/config'
import type { SpeechService } from '@services/contracts'
import { createEdgeSpeech } from './edgeSpeech'
import { createSystemSpeech } from './systemSpeech'
import { withSpeechFallback } from './withSpeechFallback'

/** Edge neural Cantonese by default. A timeout stays silent. Other failures use the Windows voice. */
export function createSpeechService(config: Pick<AppConfig, 'ttsProvider' | 'cantoneseVoice'>): SpeechService {
  const system = createSystemSpeech()
  if (config.ttsProvider === 'system') return system
  return withSpeechFallback(createEdgeSpeech(config.cantoneseVoice), system)
}
