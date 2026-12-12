import type { LanguageMode, SpeechClip } from './types'
import type {
  PopupEmptyPayload,
  PopupErrorPayload,
  PopupReadyPayload,
  PopupShowPayload,
} from './ipc'

/**
 * The only API the popup window may call.
 * Implementations live in the preload script. The renderer never touches Node or API keys.
 */
export interface EasyListenApi {
  onShow(listener: (payload: PopupShowPayload) => void): () => void
  onReady(listener: (payload: PopupReadyPayload) => void): () => void
  onEmpty(listener: (payload: PopupEmptyPayload) => void): () => void
  onError(listener: (payload: PopupErrorPayload) => void): () => void
  ready(): void
  hide(): void
  resize(height: number): void
  trySample(): void
  synthesize(request: { text: string; mode: LanguageMode }): Promise<SpeechClip>
  copy(text: string): Promise<void>
}
