import type { Point } from '@shared/types'
import type { PopupEmptyPayload, PopupErrorPayload, PopupReadyPayload, PopupShowPayload } from '@shared/ipc'

/** What the listen flow needs from the popup. The Electron window is one implementation. */
export interface PopupPort {
  beginRequest(): number
  isCurrent(requestId: number): boolean
  isVisible(): boolean
  hide(): void
  showLoading(payload: PopupShowPayload & { cursor: Point }): void
  showReady(payload: PopupReadyPayload): void
  showEmpty(payload: PopupEmptyPayload & { cursor: Point }): void
  showError(payload: PopupErrorPayload & { cursor: Point }): void
}
