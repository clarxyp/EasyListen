import { BrowserWindow, ipcMain, screen } from 'electron'
import { join } from 'path'
import { IpcChannel } from '@shared/ipc'
import type { PopupEmptyPayload, PopupErrorPayload, PopupReadyPayload, PopupShowPayload } from '@shared/ipc'
import { POPUP_MAX_HEIGHT, POPUP_MIN_HEIGHT, POPUP_WINDOW_WIDTH } from '@shared/layout'
import type { Point } from '@shared/types'
import type { PopupPort } from '../listen/popupPort'
import { log } from '../logger'

/**
 * One frameless window, created at startup and reused.
 * Creating it per shortcut would miss the "understand within 3 seconds" budget on a cold load.
 */
export class PopupController implements PopupPort {
  private readonly win: BrowserWindow
  private requestId = 0
  private anchor: Point = { x: 0, y: 0 }
  private shownAt = 0
  private quitting = false
  private rendererReady = false
  private resolveReady = (): void => {}
  private readonly readyPromise: Promise<void>

  constructor() {
    this.readyPromise = new Promise((resolve) => {
      this.resolveReady = resolve
    })

    this.win = new BrowserWindow({
      width: POPUP_WINDOW_WIDTH,
      height: 220,
      show: false,
      frame: false,
      transparent: true,
      resizable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      skipTaskbar: true,
      alwaysOnTop: true,
      hasShadow: false,
      backgroundColor: '#00000000',
      title: '悅聽',
      webPreferences: {
        preload: join(__dirname, '../preload/index.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        spellcheck: false,
      },
    })

    this.win.setAlwaysOnTop(true, 'floating')
    this.win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
    this.bindWindow()
    this.bindIpc()
  }

  async load(): Promise<void> {
    const devUrl = process.env['ELECTRON_RENDERER_URL']
    if (devUrl) {
      await this.win.loadURL(devUrl)
    } else {
      await this.win.loadFile(join(__dirname, '../renderer/index.html'))
    }
  }

  whenRendererReady(): Promise<void> {
    return this.readyPromise
  }

  beginRequest(): number {
    this.requestId += 1
    return this.requestId
  }

  isCurrent(requestId: number): boolean {
    return requestId === this.requestId
  }

  isVisible(): boolean {
    return this.win.isVisible()
  }

  hide(): void {
    this.win.hide()
  }

  showLoading(payload: PopupShowPayload & { cursor: Point }): void {
    this.reveal(payload.cursor)
    this.send(IpcChannel.show, { requestId: payload.requestId, text: payload.text, hotkeyLabel: payload.hotkeyLabel })
  }

  showReady(payload: PopupReadyPayload): void {
    this.send(IpcChannel.ready, payload)
  }

  showEmpty(payload: PopupEmptyPayload & { cursor: Point }): void {
    this.reveal(payload.cursor)
    this.send(IpcChannel.empty, {
      requestId: payload.requestId,
      hotkeyLabel: payload.hotkeyLabel,
      message: payload.message,
    })
  }

  showError(payload: PopupErrorPayload & { cursor: Point }): void {
    this.reveal(payload.cursor)
    this.send(IpcChannel.error, {
      requestId: payload.requestId,
      hotkeyLabel: payload.hotkeyLabel,
      text: payload.text,
      message: payload.message,
    })
  }

  resize(height: number): void {
    if (!Number.isFinite(height)) return
    const next = clamp(Math.round(height), POPUP_MIN_HEIGHT, POPUP_MAX_HEIGHT)
    const current = this.win.getBounds().height
    if (Math.abs(current - next) <= 1) return
    this.place(next)
  }

  toggleDevTools(): void {
    this.win.webContents.openDevTools({ mode: 'detach' })
  }

  owns(contentsId: number): boolean {
    return this.win.webContents.id === contentsId
  }

  allowQuit(): void {
    this.quitting = true
  }

  focus(): void {
    this.win.focus()
  }

  destroy(): void {
    this.win.destroy()
  }

  private reveal(cursor: Point): void {
    this.anchor = cursor
    this.place(this.win.getBounds().height)
    this.shownAt = Date.now()
    this.win.show()
    this.win.focus()
  }

  private place(height: number): void {
    const area = screen.getDisplayNearestPoint(this.anchor).workArea
    const width = Math.min(POPUP_WINDOW_WIDTH, area.width)
    const fitted = Math.min(height, area.height)
    let x = Math.round(this.anchor.x + 16)
    let y = Math.round(this.anchor.y + 18)
    if (x + width > area.x + area.width) x = Math.round(this.anchor.x - width - 12)
    if (y + fitted > area.y + area.height) y = Math.round(this.anchor.y - fitted - 12)
    x = clamp(x, area.x, area.x + area.width - width)
    y = clamp(y, area.y, area.y + area.height - fitted)
    this.win.setBounds({ x, y, width, height: fitted })
  }

  private send(channel: string, payload: unknown): void {
    if (this.win.isDestroyed()) return
    this.win.webContents.send(channel, payload)
  }

  private bindWindow(): void {
    this.win.on('blur', () => {
      if (Date.now() - this.shownAt < 300) return
      if (this.win.webContents.isDevToolsOpened()) return
      this.win.hide()
    })

    this.win.on('close', (event) => {
      if (this.quitting) return
      event.preventDefault()
      this.win.hide()
    })

    this.win.webContents.on('did-fail-load', (_event, code, description) => {
      log(`Popup failed to load (${code}): ${description}`)
    })
  }

  private bindIpc(): void {
    const fromPopup = (senderId: number): boolean => senderId === this.win.webContents.id

    ipcMain.on(IpcChannel.rendererReady, (event) => {
      if (!fromPopup(event.sender.id) || this.rendererReady) return
      this.rendererReady = true
      this.resolveReady()
    })

    ipcMain.on(IpcChannel.hide, (event) => {
      if (!fromPopup(event.sender.id)) return
      this.hide()
    })

    ipcMain.on(IpcChannel.resize, (event, height: unknown) => {
      if (!fromPopup(event.sender.id) || typeof height !== 'number') return
      this.resize(height)
    })
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
