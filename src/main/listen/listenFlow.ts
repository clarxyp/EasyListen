import { CAPTURE_FAILED_MESSAGE, EMPTY_SELECTION_MESSAGE, GENERIC_READ_FAILED } from '@shared/messages'
import { SAMPLE_TEXT } from '@shared/sample'
import type { Point } from '@shared/types'
import type { LessonServices } from '@services/contracts'
import { ProviderError } from '@services/errors'
import { explainText } from '@services/lesson/explainText'
import type { PopupPort } from './popupPort'

export interface ListenDeps {
  popup: PopupPort
  services: LessonServices
  hotkeyLabel: string
  capture: () => Promise<string | null>
  sleep: (ms: number) => Promise<void>
  cursor: () => Point
}

/**
 * Highlight, then the shortcut.
 * The popup is hidden before the copy keystroke so we do not copy our own card.
 * Focus needs a short pause to return to the previous app. 120ms is an assumption, not a measured constant.
 */
export async function listenToSelection(deps: ListenDeps): Promise<void> {
  const cursor = deps.cursor()
  const requestId = deps.popup.beginRequest()

  try {
    if (deps.popup.isVisible()) {
      deps.popup.hide()
      await deps.sleep(120)
    }
    const text = await deps.capture()
    if (!deps.popup.isCurrent(requestId)) return
    if (!text) {
      deps.popup.showEmpty({
        requestId,
        hotkeyLabel: deps.hotkeyLabel,
        message: EMPTY_SELECTION_MESSAGE,
        cursor,
      })
      return
    }
    await presentText(deps, requestId, text, cursor)
  } catch (error) {
    if (!deps.popup.isCurrent(requestId)) return
    deps.popup.showError({
      requestId,
      hotkeyLabel: deps.hotkeyLabel,
      text: '',
      message: error instanceof ProviderError ? error.message : CAPTURE_FAILED_MESSAGE,
      cursor,
    })
  }
}

export async function showSample(deps: ListenDeps): Promise<void> {
  const requestId = deps.popup.beginRequest()
  await presentText(deps, requestId, SAMPLE_TEXT, deps.cursor())
}

async function presentText(deps: ListenDeps, requestId: number, text: string, cursor: Point): Promise<void> {
  deps.popup.showLoading({ requestId, text, hotkeyLabel: deps.hotkeyLabel, cursor })
  try {
    const card = await explainText(text, deps.services, {
      onPreview: (preview) => {
        if (!deps.popup.isCurrent(requestId)) return
        deps.popup.showReady({ requestId, hotkeyLabel: deps.hotkeyLabel, card: preview })
      },
    })
    if (!deps.popup.isCurrent(requestId)) return
    deps.popup.showReady({ requestId, hotkeyLabel: deps.hotkeyLabel, card })
  } catch (error) {
    if (!deps.popup.isCurrent(requestId)) return
    deps.popup.showError({
      requestId,
      hotkeyLabel: deps.hotkeyLabel,
      text,
      message: error instanceof ProviderError ? error.message : GENERIC_READ_FAILED,
      cursor,
    })
  }
}
