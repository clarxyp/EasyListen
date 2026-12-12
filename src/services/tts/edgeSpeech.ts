import { Readable } from 'stream'
import { ProviderError } from '@services/errors'
import { CANTONESE_VOICE_TIMEOUT, NOTHING_TO_PLAY } from '@shared/messages'
import type { SpeechClip, SpeechRequest } from '@shared/types'
import type { SpeechService } from '@services/contracts'
import { speechParts } from '@shared/speechText'
import { assertCanSpeak } from './systemSpeech'

const ENGLISH_VOICE = 'en-US-AriaNeural'

type EdgeClient = {
  setMetadata(voice: string, format: string): Promise<void>
  toStream(text: string): { audioStream: Readable }
  close?: () => void
}

type EdgeModule = {
  MsEdgeTTS: new () => EdgeClient
  OUTPUT_FORMAT: { AUDIO_24KHZ_48KBITRATE_MONO_MP3: string }
}

/**
 * Cantonese neural voice from Microsoft Edge's read-aloud service.
 * Chinese and English are requested separately, because one request that contains
 * both is read entirely in English. Playback rate is applied in the popup,
 * so Play and Slow share the same audio.
 */
export function createEdgeSpeech(voice: string): SpeechService {
  return {
    async synthesize(request: SpeechRequest): Promise<SpeechClip> {
      const text = assertCanSpeak(request)
      const parts = speechParts(text)
      if (parts.length === 0) throw new ProviderError(NOTHING_TO_PLAY, 'rejected')
      const buffers = await synthesizeParts(voice, parts)
      const encoded = buffers.map((buffer) => buffer.toString('base64'))
      if (encoded.length === 1) {
        return { kind: 'buffer', mimeType: 'audio/mpeg', base64: encoded[0] }
      }
      return { kind: 'segments', mimeType: 'audio/mpeg', parts: encoded }
    },
  }
}

async function synthesizeParts(
  cantoneseVoice: string,
  parts: Array<{ lang: 'zh-HK' | 'en-US'; text: string }>,
): Promise<Buffer[]> {
  let mod: EdgeModule
  try {
    const loaded = (await import('msedge-tts')) as EdgeModule & { default?: EdgeModule }
    mod = typeof loaded.MsEdgeTTS === 'function' ? loaded : (loaded.default ?? loaded)
  } catch (error) {
    throw new ProviderError(voiceFailure(error, parts.map((part) => part.text).join('')))
  }

  if (typeof mod.MsEdgeTTS !== 'function' || !mod.OUTPUT_FORMAT) {
    throw new ProviderError('Cantonese voice is unavailable.')
  }

  const tts = new mod.MsEdgeTTS()
  const buffers: Buffer[] = []
  let activeVoice = ''
  try {
    for (const part of parts) {
      const voice = part.lang === 'zh-HK' ? cantoneseVoice : ENGLISH_VOICE
      if (voice !== activeVoice) {
        await withTimeout(
          tts.setMetadata(voice, mod.OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3),
          15000,
          CANTONESE_VOICE_TIMEOUT,
        )
        activeVoice = voice
      }
      const { audioStream } = tts.toStream(part.text)
      const buffer = await withTimeout(readStream(audioStream), 20000, CANTONESE_VOICE_TIMEOUT)
      if (buffer.length < 100) throw new ProviderError('Cantonese voice returned no audio.')
      buffers.push(buffer)
    }
    return buffers
  } catch (error) {
    if (error instanceof ProviderError) {
      console.log(`[EasyListen] ${error.message}`)
      throw error
    }
    throw new ProviderError(voiceFailure(error, parts.map((part) => part.text).join('')))
  } finally {
    tts.close?.()
  }
}

async function readStream(stream: Readable): Promise<Buffer> {
  const chunks: Buffer[] = []
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  }
  return Buffer.concat(chunks)
}

/** Keeps the spoken sentence out of the log. The fallback then uses the Windows voice. */
function voiceFailure(error: unknown, text: string): string {
  const detail = error instanceof Error ? error.message.replace(/\s+/g, ' ').trim() : ''
  const safe = detail && !detail.includes(text) && detail.length < 180 ? detail : ''
  const message = safe ? `Cantonese voice is unavailable. ${safe}` : 'Cantonese voice is unavailable.'
  console.log(`[EasyListen] ${message}`)
  return message
}

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new ProviderError(message, 'timeout')), ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error: unknown) => {
        clearTimeout(timer)
        reject(error)
      },
    )
  })
}
