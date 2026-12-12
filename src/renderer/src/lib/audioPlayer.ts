import { playbackSpeed } from '@shared/playback'
import { speechParts } from '@shared/speechText'
import type { PlaybackRate, SpeechClip } from '@shared/types'

/**
 * Plays either synthesized MP3 or the system voice.
 * `isStale` lets a newer Play or Slow call cancel this one without a second voice talking over it.
 */
let currentAudio: HTMLAudioElement | null = null

export function stopEngine(): void {
  if (currentAudio) {
    currentAudio.pause()
    currentAudio.src = ''
    currentAudio = null
  }
  window.speechSynthesis?.cancel()
}

export async function playClip(clip: SpeechClip, rate: PlaybackRate, isStale: () => boolean): Promise<void> {
  stopEngine()
  if (isStale()) return

  if (clip.kind === 'buffer' || clip.kind === 'segments') {
    const pieces = clip.kind === 'buffer' ? [clip.base64] : clip.parts
    const speed = playbackSpeed(rate).audio
    for (const piece of pieces) {
      if (isStale()) return
      await playBuffer(piece, clip.mimeType, speed, isStale)
    }
    return
  }

  const speed = playbackSpeed(rate).speech
  const cantonese = systemHasCantoneseVoice()
  let spoke = false
  for (const part of speechParts(clip.text)) {
    if (isStale()) return
    if (part.lang === 'zh-HK' && !cantonese) continue
    spoke = true
    await speak(part.text, part.lang, speed, isStale)
  }
  if (!spoke && !isStale()) throw new Error('No Cantonese voice is installed.')
}

export function systemHasCantoneseVoice(): boolean {
  return voiceFor('zh-HK') !== undefined
}

function voiceFor(lang: string): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis?.getVoices() ?? []
  const wanted = lang.toLowerCase()
  const exact = voices.find((voice) => voice.lang.toLowerCase() === wanted)
  if (exact) return exact
  if (wanted.startsWith('zh')) {
    return voices.find((voice) => voice.lang.toLowerCase().startsWith('zh-hk'))
  }
  const prefix = wanted.slice(0, 2)
  return voices.find((voice) => voice.lang.toLowerCase().startsWith(prefix))
}

async function playBuffer(base64: string, mimeType: string, playbackRate: number, isStale: () => boolean): Promise<void> {
  const bytes = decodeBase64(base64)
  const url = URL.createObjectURL(new Blob([toArrayBuffer(bytes)], { type: mimeType }))
  const audio = new Audio(url)
  audio.playbackRate = playbackRate
  currentAudio = audio

  try {
    await audio.play()
    if (isStale()) {
      audio.pause()
      return
    }
    await new Promise<void>((resolve, reject) => {
      audio.onended = () => resolve()
      audio.onerror = () => reject(new Error('Playback failed.'))
    })
  } finally {
    URL.revokeObjectURL(url)
    if (currentAudio === audio) currentAudio = null
  }
}

function speak(text: string, lang: string, rate: number, isStale: () => boolean): Promise<void> {
  return new Promise((resolve, reject) => {
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang
    utterance.rate = rate
    const voice = voiceFor(lang)
    if (voice) utterance.voice = voice
    utterance.onend = () => resolve()
    utterance.onerror = () => reject(new Error('Playback failed.'))
    if (isStale()) {
      resolve()
      return
    }
    window.speechSynthesis.speak(utterance)
  })
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new ArrayBuffer(bytes.byteLength)
  new Uint8Array(copy).set(bytes)
  return copy
}

function decodeBase64(value: string): Uint8Array {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }
  return bytes
}
