import { ProviderError } from '@services/errors'

/**
 * Reads the highlighted text by sending Ctrl+C, then puts the previous text clipboard back.
 *
 * A sentinel is written first so a selection that already matches the clipboard is still detected.
 * The previous clipboard value stays in memory only for this call. It is not logged or stored.
 * Non-text clipboard contents (files, images) are not restored. That limit is documented in the README.
 */
export interface ClipboardPort {
  /** Electron 45 returns promises. Tests may return plain strings. */
  readText(): string | Promise<string>
  writeText(text: string): void | Promise<void>
}

export interface CaptureOptions {
  clipboard: ClipboardPort
  sendCopy: () => Promise<void>
  sleep: (ms: number) => Promise<void>
  timeoutMs?: number
  intervalMs?: number
}

export async function captureSelection(options: CaptureOptions): Promise<string | null> {
  const timeoutMs = options.timeoutMs ?? 500
  const intervalMs = options.intervalMs ?? 30
  const previous = await options.clipboard.readText()
  const sentinel = `__easylisten_${Date.now()}_${Math.random().toString(36).slice(2)}`
  await options.clipboard.writeText(sentinel)

  try {
    await options.sendCopy()
    const started = Date.now()
    let value = await options.clipboard.readText()
    while (value === sentinel && Date.now() - started < timeoutMs) {
      await options.sleep(intervalMs)
      value = await options.clipboard.readText()
    }
    if (!value || value === sentinel) return null
    const selected = value.replace(/[\uFEFF\u200B]/g, '').trim()
    return selected.length > 0 ? selected : null
  } catch (error) {
    if (error instanceof ProviderError) throw error
    throw new ProviderError('Could not read the highlighted text. Click the app that contains the text and try the shortcut again.')
  } finally {
    await options.clipboard.writeText(previous)
  }
}
