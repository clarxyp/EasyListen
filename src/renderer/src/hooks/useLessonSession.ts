import { useCallback, useEffect, useRef } from 'react'
import type { MutableRefObject } from 'react'
import { formatCard } from '@shared/formatCard'
import { PLAYBACK_FAILED } from '@shared/messages'
import type { PlaybackRate, SpeechClip } from '@shared/types'
import { playClip, stopEngine, systemHasCantoneseVoice } from '../lib/audioPlayer'
import { usePopupStore } from '../store/usePopupStore'

/**
 * Subscribes to the main process and owns playback.
 * Autoplay starts when a card first becomes ready. A later translation update keeps the same request id,
 * so the voice is not restarted when the English line arrives.
 */
export function useLessonSession(): {
  play: (rate: PlaybackRate) => void
  stop: () => void
  copy: () => Promise<void>
  hide: () => void
  trySample: () => void
} {
  const phase = usePopupStore((state) => state.phase)
  const requestId = usePopupStore((state) => state.requestId)
  const showLoading = usePopupStore((state) => state.showLoading)
  const showReady = usePopupStore((state) => state.showReady)
  const showEmpty = usePopupStore((state) => state.showEmpty)
  const showError = usePopupStore((state) => state.showError)
  const setPlayback = usePopupStore((state) => state.setPlayback)

  const token = useRef(0)
  const cache = useRef<{ key: string; clip: SpeechClip } | null>(null)

  const runPlay = useCallback(
    async (my: number, rate: PlaybackRate) => {
      const state = usePopupStore.getState()
      if (state.phase !== 'ready' || !state.text.trim()) return
      setPlayback('loading', rate, null)
      try {
        const clip = await loadClip(cache, state.mode, state.text)
        if (token.current !== my) return
        const voiceNote =
          clip.kind === 'system' && !systemHasCantoneseVoice()
            ? 'The Cantonese voice did not respond, and Windows has no Cantonese voice installed.'
            : null
        setPlayback('playing', rate, voiceNote)
        await playClip(clip, rate, () => token.current !== my)
        if (token.current !== my) return
        setPlayback('idle', null, voiceNote)
      } catch (error) {
        if (token.current !== my) return
        stopEngine()
        setPlayback('idle', null, playbackMessage(error))
      }
    },
    [setPlayback],
  )

  const play = useCallback(
    (rate: PlaybackRate) => {
      const my = ++token.current
      void runPlay(my, rate)
    },
    [runPlay],
  )

  const stop = useCallback(() => {
    token.current += 1
    stopEngine()
    setPlayback('idle', null, null)
  }, [setPlayback])

  useEffect(() => {
    const api = window.easylisten
    if (!api) return
    const unsubscribe = [
      api.onShow(showLoading),
      api.onReady(showReady),
      api.onEmpty(showEmpty),
      api.onError(showError),
    ]
    api.ready()
    return () => {
      for (const stop of unsubscribe) stop()
    }
  }, [showEmpty, showError, showLoading, showReady])

  useEffect(() => {
    if (phase !== 'ready') return
    const my = ++token.current
    void runPlay(my, 'normal')
    return () => {
      token.current += 1
      stopEngine()
    }
  }, [phase, requestId, runPlay])

  useEffect(() => {
    const onHide = () => {
      if (!document.hidden) return
      token.current += 1
      stopEngine()
      setPlayback('idle', null, null)
    }
    document.addEventListener('visibilitychange', onHide)
    window.speechSynthesis?.getVoices()
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [setPlayback])

  const hide = useCallback(() => {
    window.easylisten?.hide()
  }, [])

  const trySample = useCallback(() => {
    window.easylisten?.trySample()
  }, [])

  const copy = useCallback(async () => {
    const state = usePopupStore.getState()
    const value =
      state.phase === 'ready'
        ? formatCard({
            text: state.text,
            jyutping: state.jyutping,
            translation: state.translation,
            words: state.words,
          })
        : state.text
    if (!value.trim()) return
    await window.easylisten?.copy(value)
  }, [])

  return { play, stop, copy, hide, trySample }
}

async function loadClip(
  cache: MutableRefObject<{ key: string; clip: SpeechClip } | null>,
  mode: 'cantonese' | 'mandarin',
  text: string,
): Promise<SpeechClip> {
  const key = `${mode}:${text}`
  if (cache.current?.key === key) return cache.current.clip
  const api = window.easylisten
  if (!api) throw new Error(PLAYBACK_FAILED)
  const clip = await api.synthesize({ text, mode })
  cache.current = { key, clip }
  return clip
}

function playbackMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : ''
  const cleaned = raw.replace(/^Error invoking remote method '[^']+':\s*/, '')
  if (cleaned && cleaned.length < 180) return cleaned
  return PLAYBACK_FAILED
}
