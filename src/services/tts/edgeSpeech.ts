import { Readable } from 'stream'
import { ProviderError } from '@services/errors'
import type { SpeechClip, SpeechRequest } from '@shared/types'
import type { SpeechService } from '@services/contracts'
import { assertCanSpeak } from './systemSpeech'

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
 * One clip is synthesized at normal speed. The popup slows it with playbackRate,
 * so Play and Slow share a single network request.
 */
export function createEdgeSpeech(voice: string): SpeechService {
  return {
    async synthesize(request: SpeechRequest): Promise<SpeechClip> {
      const text = assertCanSpeak(request)
      const buffer = await synthesizeMp3(voice, text)
      if (buffer.length < 100) throw new ProviderError('Cantonese voice returned no audio.')
      return {
        kind: 'buffer',
        mimeType: 'audio/mpeg',
        base64: buffer.toString('base64'),
      }
    },
  }
}

async function synthesizeMp3(voice: string, text: string): Promise<Buffer> {
  let mod: EdgeModule
  try {
    const loaded = (await import('msedge-tts')) as EdgeModule & { default?: EdgeModule }
    mod = typeof loaded.MsEdgeTTS === 'function' ? loaded : (loaded.default ?? loaded)
  } catch (error) {
    throw new ProviderError(voiceFailure(error, text))
  }

  if (typeof mod.MsEdgeTTS !== 'function' || !mod.OUTPUT_FORMAT) {
    throw new ProviderError('Cantonese voice is unavailable.')
  }
  const tts = new mod.MsEdgeTTS()
  try {
    await withTimeout(
      tts.setMetadata(voice, mod.OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3),
      8000,
      'Cantonese voice timed out.',
    )
    const { audioStream } = tts.toStream(text)
    return await withTimeout(readStream(audioStream), 12000, 'Cantonese voice timed out.')
  } catch (error) {
    if (error instanceof ProviderError) {
      console.log(`[EasyListen] ${error.message}`)
      throw error
    }
    throw new ProviderError(voiceFailure(error, text))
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
    const timer = setTimeout(() => reject(new ProviderError(message)), ms)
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
