import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron'
import type { EasyListenApi } from '@shared/bridge'
import { IpcChannel } from '@shared/ipc'
import type { PopupEmptyPayload, PopupErrorPayload, PopupReadyPayload, PopupShowPayload } from '@shared/ipc'
import type { LanguageMode, SpeechClip } from '@shared/types'

/**
 * Exposes a narrow bridge. The page cannot require Electron, read the clipboard, or see API keys.
 */
const api: EasyListenApi = {
  onShow(listener) {
    return subscribe(IpcChannel.show, listener)
  },
  onReady(listener) {
    return subscribe(IpcChannel.ready, listener)
  },
  onEmpty(listener) {
    return subscribe(IpcChannel.empty, listener)
  },
  onError(listener) {
    return subscribe(IpcChannel.error, listener)
  },
  ready() {
    ipcRenderer.send(IpcChannel.rendererReady)
  },
  hide() {
    ipcRenderer.send(IpcChannel.hide)
  },
  resize(height) {
    ipcRenderer.send(IpcChannel.resize, height)
  },
  trySample() {
    ipcRenderer.send(IpcChannel.sample)
  },
  synthesize(request: { text: string; mode: LanguageMode }) {
    return ipcRenderer.invoke(IpcChannel.synthesize, request) as Promise<SpeechClip>
  },
  copy(text: string) {
    return ipcRenderer.invoke(IpcChannel.copy, text) as Promise<void>
  },
}

function subscribe<T>(channel: string, listener: (payload: T) => void): () => void {
  const wrapped = (_event: IpcRendererEvent, payload: T) => listener(payload)
  ipcRenderer.on(channel, wrapped)
  return () => ipcRenderer.removeListener(channel, wrapped)
}

contextBridge.exposeInMainWorld('easylisten', api)

export type { PopupEmptyPayload, PopupErrorPayload, PopupReadyPayload, PopupShowPayload }
