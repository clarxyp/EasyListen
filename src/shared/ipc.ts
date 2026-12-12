import type { LessonCard } from './types'

/** Channel names are the whole IPC surface. The preload script is the only bridge. */
export const IpcChannel = {
  show: 'popup:show',
  ready: 'popup:ready',
  empty: 'popup:empty',
  error: 'popup:error',
  hide: 'popup:hide',
  resize: 'popup:resize',
  sample: 'popup:sample',
  rendererReady: 'popup:renderer-ready',
  synthesize: 'tts:synthesize',
  copy: 'clipboard:copy',
} as const

export interface PopupShowPayload {
  requestId: number
  text: string
  hotkeyLabel: string
}

export interface PopupReadyPayload {
  requestId: number
  hotkeyLabel: string
  card: LessonCard
}

export interface PopupEmptyPayload {
  requestId: number
  hotkeyLabel: string
  message: string
}

export interface PopupErrorPayload {
  requestId: number
  hotkeyLabel: string
  text: string
  message: string
}
