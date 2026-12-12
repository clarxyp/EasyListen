import { describe, expect, it } from 'vitest'
import { SAMPLE_TEXT, SAMPLE_TRANSLATION } from '@shared/sample'
import type { LessonServices } from '@services/contracts'
import { createGlossaryTranslation } from '@services/translation/glossaryTranslation'
import { listenToSelection, showSample, type ListenDeps } from '../src/main/listen/listenFlow'
import type { PopupPort } from '../src/main/listen/popupPort'

function recordingPopup(): PopupPort & { events: string[] } {
  let current = 0
  let visible = false
  const events: string[] = []
  return {
    events,
    beginRequest() {
      current += 1
      return current
    },
    isCurrent(requestId) {
      return requestId === current
    },
    isVisible() {
      return visible
    },
    hide() {
      visible = false
      events.push('hide')
    },
    showLoading(payload) {
      visible = true
      events.push(`loading:${payload.text}`)
    },
    showReady(payload) {
      events.push(`ready:${payload.card.translation ?? 'pending'}`)
    },
    showEmpty() {
      visible = true
      events.push('empty')
    },
    showError(payload) {
      visible = true
      events.push(`error:${payload.message}`)
    },
  }
}

function deps(overrides: Partial<ListenDeps> & { popup: PopupPort }): ListenDeps {
  const glossary = createGlossaryTranslation()
  const services: LessonServices = {
    pronunciation: {
      async pronounce() {
        return {
          jyutping: 'cing2 tai4 gung1 go3 jan4 lei5 lik6 biu2',
          characters: [],
          words: [
            { text: '請提供', start: 0, end: 3, jyutping: 'cing2 tai4 gung1' },
            { text: '個人', start: 3, end: 5, jyutping: 'go3 jan4' },
            { text: '履歷表', start: 5, end: 8, jyutping: 'lei5 lik6 biu2' },
          ],
        }
      },
    },
    glossary,
    translation: glossary,
  }
  return {
    services,
    hotkeyLabel: 'Ctrl + Shift + L',
    sleep: async () => {},
    cursor: () => ({ x: 10, y: 20 }),
    capture: async () => SAMPLE_TEXT,
    ...overrides,
  }
}

describe('listen flow', () => {
  it('shows a lesson card after a selection is captured', async () => {
    const popup = recordingPopup()
    await listenToSelection(deps({ popup }))
    expect(popup.events).toEqual([`loading:${SAMPLE_TEXT}`, `ready:${SAMPLE_TRANSLATION}`])
  })

  it('shows the empty state when nothing is selected', async () => {
    const popup = recordingPopup()
    await listenToSelection(deps({ popup, capture: async () => null }))
    expect(popup.events).toEqual(['empty'])
  })

  it('hides an open popup before copying again', async () => {
    const popup = recordingPopup()
    popup.showLoading({ requestId: popup.beginRequest(), text: 'old', hotkeyLabel: 'Ctrl + Shift + L', cursor: { x: 0, y: 0 } })
    await listenToSelection(deps({ popup }))
    expect(popup.events[0]).toBe('loading:old')
    expect(popup.events[1]).toBe('hide')
  })

  it('opens the sample sentence from the tray action', async () => {
    const popup = recordingPopup()
    await showSample(deps({ popup, capture: async () => null }))
    expect(popup.events.at(-1)).toBe(`ready:${SAMPLE_TRANSLATION}`)
  })
})
