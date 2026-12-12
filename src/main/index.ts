import { app, clipboard, globalShortcut, ipcMain, screen, type Tray } from 'electron'
import { formatAccelerator } from '@shared/formatAccelerator'
import { IpcChannel } from '@shared/ipc'
import { PLAYBACK_FAILED } from '@shared/messages'
import { readConfig, wantsPreview } from '@services/config'
import { createLessonServices } from '@services/createLessonServices'
import { ProviderError } from '@services/errors'
import { captureSelection } from '@services/selection/captureSelection'
import { createSpeechService } from '@services/tts/createSpeechService'
import { parseSpeechRequest } from '@services/tts/parseSpeechRequest'
import { listenToSelection, showSample, type ListenDeps } from './listen/listenFlow'
import { loadEnv } from './loadEnv'
import { log } from './logger'
import { PopupController } from './popup/popupController'
import { sendCopyKeystroke } from './selection/sendCopyKeystroke'
import { sleep } from './sleep'
import { createTray } from './tray/createTray'

/**
 * EasyListen stays in the tray. There is no main window.
 * Ctrl+Shift+L captures the highlight, then the popup shows a lesson card.
 */
const gotLock = app.requestSingleInstanceLock()
if (!gotLock) app.quit()

loadEnv()
const config = readConfig(process.env)
const hotkeyLabel = formatAccelerator(config.hotkey, process.platform)

let popup: PopupController | null = null
let tray: Tray | null = null

app.whenReady().then(async () => {
  app.setAppUserModelId('com.easylisten.desktop')

  const services = createLessonServices(config)
  const speech = createSpeechService(config)
  popup = new PopupController()
  await popup.load()

  const deps: ListenDeps = {
    popup,
    services,
    hotkeyLabel,
    sleep,
    cursor: () => screen.getCursorScreenPoint(),
    capture: () =>
      captureSelection({
        clipboard,
        sendCopy: sendCopyKeystroke,
        sleep,
      }),
  }

  const runListen = () => {
    void whenPopupReady(popup).then(() => listenToSelection(deps))
  }
  const runSample = () => {
    void whenPopupReady(popup).then(() => showSample(deps))
  }

  const registered = globalShortcut.register(config.hotkey, runListen)
  if (!registered) log(`Could not register ${config.hotkey}. Use the tray menu instead.`)

  tray = createTray({
    tooltip: `悅聽 Jyut6 Teng1 — ${hotkeyLabel}`,
    onListen: runListen,
    onSample: runSample,
    onQuit: () => app.quit(),
    onDevTools: app.isPackaged ? undefined : () => popup?.toggleDevTools(),
  })

  ipcMain.on(IpcChannel.sample, () => {
    runSample()
  })

  ipcMain.handle(IpcChannel.synthesize, async (event, payload: unknown) => {
    if (!popup?.owns(event.sender.id)) {
      throw new Error(PLAYBACK_FAILED)
    }
    try {
      return await speech.synthesize(parseSpeechRequest(payload))
    } catch (error) {
      const message = error instanceof ProviderError ? error.message : PLAYBACK_FAILED
      throw new Error(message)
    }
  })

  ipcMain.handle(IpcChannel.copy, async (event, text: unknown) => {
    if (!popup?.owns(event.sender.id)) return
    if (typeof text !== 'string') return
    await clipboard.writeText(text.slice(0, 20000))
  })

  log(`Ready. Shortcut: ${hotkeyLabel}.`)
  log(`OpenAI translation: ${config.openAiApiKey ? 'enabled' : 'off, using the built-in glossary.'}`)
  log(`Jyutping: ${config.jyutpingProvider}. Speech: ${config.ttsProvider}.`)

  // Warm the dictionary so the first real shortcut is not also the first disk read.
  void services.pronunciation.pronounce('請').catch(() => {
    log('Jyutping dictionary did not warm up. The first shortcut will try again.')
  })

  if (wantsPreview(config, process.argv)) {
    await whenPopupReady(popup)
    log('Opening the sample sentence.')
    await showSample(deps)
  }
}).catch((error: unknown) => {
  log(error instanceof Error ? error.message : 'Startup failed.')
  app.quit()
})

app.on('second-instance', () => {
  if (popup?.isVisible()) popup.focus()
})

app.on('before-quit', () => {
  popup?.allowQuit()
  tray?.destroy()
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})

app.on('window-all-closed', () => {
  // The popup hides instead of closing. The process lives in the tray.
})

async function whenPopupReady(controller: PopupController | null): Promise<void> {
  if (!controller) return
  let ready = false
  await Promise.race([
    controller.whenRendererReady().then(() => {
      ready = true
    }),
    sleep(5000),
  ])
  if (!ready) log('Popup did not report ready. Sending the lesson anyway.')
}
