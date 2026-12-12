import { describe, expect, it } from 'vitest'
import { CANTONESE_VOICE_TIMEOUT } from '@shared/messages'
import { formatAccelerator } from '@shared/formatAccelerator'
import { formatCard } from '@shared/formatCard'
import { playbackSpeed } from '@shared/playback'
import { readConfig, wantsPreview } from '@services/config'
import { parseTranslationContent } from '@services/translation/parseTranslation'
import { parseSpeechRequest } from '@services/tts/parseSpeechRequest'
import { withSpeechFallback } from '@services/tts/withSpeechFallback'
import { ProviderError } from '@services/errors'
import type { SpeechService } from '@services/contracts'
import { renderTrayPng } from '../src/main/tray/renderTrayIcon'

describe('config', () => {
  it('uses offline defaults when the environment is empty', () => {
    const config = readConfig({})
    expect(config.openAiApiKey).toBeNull()
    expect(config.ttsProvider).toBe('edge')
    expect(config.jyutpingProvider).toBe('local')
    expect(config.hotkey).toBe('CommandOrControl+Shift+L')
    expect(config.preview).toBe(false)
  })

  it('does not enable the Jyutping API without a URL', () => {
    expect(readConfig({ JYUTPING_PROVIDER: 'api' }).jyutpingProvider).toBe('local')
  })

  it('treats preview as on only for the value 1 or the CLI flag', () => {
    expect(wantsPreview(readConfig({ EASYLISTEN_PREVIEW: '1' }), [])).toBe(true)
    expect(wantsPreview(readConfig({}), ['--preview'])).toBe(true)
    expect(wantsPreview(readConfig({ EASYLISTEN_PREVIEW: 'true' }), [])).toBe(false)
  })
})

describe('formatters', () => {
  it('shows the Windows shortcut', () => {
    expect(formatAccelerator('CommandOrControl+Shift+L', 'win32')).toBe('Ctrl + Shift + L')
  })

  it('copies the card as text', () => {
    const text = formatCard({
      text: '請提供個人履歷表',
      jyutping: 'cing2 tai4 gung1 go3 jan4 lei5 lik6 biu2',
      translation: 'Please provide your resume.',
      words: [{ text: '個人', start: 3, end: 5, jyutping: 'go3 jan4', gloss: 'personal' }],
    })
    expect(text).toContain('Please provide your resume.')
    expect(text).toContain('個人\tgo3 jan4\tpersonal')
  })

  it('slows playback without halving it', () => {
    expect(playbackSpeed('normal')).toEqual({ audio: 1, speech: 1 })
    expect(playbackSpeed('slow').audio).toBeGreaterThan(0.6)
    expect(playbackSpeed('slow').audio).toBeLessThan(1)
  })
})

describe('parseTranslationContent', () => {
  it('reads a JSON sentence and aligned glosses', () => {
    const parsed = parseTranslationContent('{"translation":"Hello.","glosses":["hello"]}', 1)
    expect(parsed).toEqual({ translation: 'Hello.', glosses: ['hello'] })
  })

  it('drops glosses when the model returns the wrong number', () => {
    const parsed = parseTranslationContent('```json\n{"translation":"Hello.","glosses":[]}\n```', 2)
    expect(parsed.translation).toBe('Hello.')
    expect(parsed.glosses).toBeNull()
  })

  it('rejects a payload with no sentence', () => {
    expect(() => parseTranslationContent('{"glosses":[]}', 0)).toThrow()
  })
})

describe('speech', () => {
  it('rejects an empty playback request', () => {
    expect(() => parseSpeechRequest({ text: '  ', mode: 'cantonese' })).toThrow(ProviderError)
  })

  it('falls back when the primary voice is unavailable', async () => {
    const primary: SpeechService = {
      async synthesize() {
        throw new Error('offline')
      },
    }
    const fallback: SpeechService = {
      async synthesize() {
        return { kind: 'system', lang: 'zh-HK', text: '你好' }
      },
    }
    const clip = await withSpeechFallback(primary, fallback).synthesize({ text: '你好', mode: 'cantonese' })
    expect(clip.kind).toBe('system')
  })

  it('stays silent when the Cantonese voice times out', async () => {
    const primary: SpeechService = {
      async synthesize() {
        throw new ProviderError(CANTONESE_VOICE_TIMEOUT, 'timeout')
      },
    }
    const fallback: SpeechService = {
      async synthesize() {
        throw new Error('should not run')
      },
    }
    await expect(withSpeechFallback(primary, fallback).synthesize({ text: '你好', mode: 'cantonese' })).rejects.toThrow(
      CANTONESE_VOICE_TIMEOUT,
    )
  })

  it('does not fall back when the request itself is rejected', async () => {
    const primary: SpeechService = {
      async synthesize() {
        throw new ProviderError('Mandarin playback is not in this version.', 'rejected')
      },
    }
    const fallback: SpeechService = {
      async synthesize() {
        throw new Error('should not run')
      },
    }
    await expect(
      withSpeechFallback(primary, fallback).synthesize({ text: '你好', mode: 'mandarin' }),
    ).rejects.toThrow('Mandarin playback is not in this version.')
  })
})

describe('tray icon', () => {
  it('encodes a PNG signature', () => {
    const png = renderTrayPng(16)
    expect(Array.from(png.subarray(0, 8))).toEqual([137, 80, 78, 71, 13, 10, 26, 10])
  })
})
