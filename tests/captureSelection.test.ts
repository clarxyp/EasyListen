import { describe, expect, it } from 'vitest'
import { ProviderError } from '@services/errors'
import { captureSelection, type ClipboardPort } from '@services/selection/captureSelection'

function memoryClipboard(initial: string): ClipboardPort & { value: string } {
  return {
    value: initial,
    readText() {
      return this.value
    },
    writeText(text: string) {
      this.value = text
    },
  }
}

describe('captureSelection', () => {
  it('returns the copied selection and restores the previous clipboard text', async () => {
    const clipboard = memoryClipboard('keep me')
    const selected = await captureSelection({
      clipboard,
      sleep: async () => {},
      sendCopy: async () => {
        clipboard.writeText('請提供個人履歷表')
      },
    })
    expect(selected).toBe('請提供個人履歷表')
    expect(clipboard.value).toBe('keep me')
  })

  it('returns null when nothing was copied, and still restores the clipboard', async () => {
    const clipboard = memoryClipboard('keep me')
    const selected = await captureSelection({
      clipboard,
      sleep: async () => {},
      timeoutMs: 0,
      sendCopy: async () => {},
    })
    expect(selected).toBeNull()
    expect(clipboard.value).toBe('keep me')
  })

  it('restores the clipboard when the keystroke fails', async () => {
    const clipboard = memoryClipboard('keep me')
    await expect(
      captureSelection({
        clipboard,
        sleep: async () => {},
        sendCopy: async () => {
          throw new ProviderError('Could not read the highlighted text. Click the app that contains the text and try the shortcut again.')
        },
      }),
    ).rejects.toBeInstanceOf(ProviderError)
    expect(clipboard.value).toBe('keep me')
  })
})
