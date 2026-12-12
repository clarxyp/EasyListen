import { create } from 'zustand'
import type { PopupEmptyPayload, PopupErrorPayload, PopupReadyPayload, PopupShowPayload } from '@shared/ipc'
import type { CharacterReading, LanguageMode, LessonWord, PlaybackRate, PopupPhase, TranslationSource } from '@shared/types'

export type PlaybackStatus = 'idle' | 'loading' | 'playing'

interface PopupState {
  requestId: number
  phase: PopupPhase
  hotkeyLabel: string
  text: string
  mode: LanguageMode
  jyutping: string
  characters: CharacterReading[]
  words: LessonWord[]
  translation: string | null
  translationSource: TranslationSource | null
  notice: string | null
  error: string | null
  playback: PlaybackStatus
  activeRate: PlaybackRate | null
  playbackError: string | null
  showLoading: (payload: PopupShowPayload) => void
  showReady: (payload: PopupReadyPayload) => void
  showEmpty: (payload: PopupEmptyPayload) => void
  showError: (payload: PopupErrorPayload) => void
  setPlayback: (playback: PlaybackStatus, activeRate: PlaybackRate | null, playbackError: string | null) => void
}

const initial = {
  requestId: 0,
  phase: 'empty' as const,
  hotkeyLabel: 'Ctrl + Shift + L',
  text: '',
  mode: 'cantonese' as const,
  jyutping: '',
  characters: [] as CharacterReading[],
  words: [] as LessonWord[],
  translation: null,
  translationSource: null,
  notice: null,
  error: null,
  playback: 'idle' as const,
  activeRate: null,
  playbackError: null,
}

export const usePopupStore = create<PopupState>((set) => ({
  ...initial,
  showLoading: (payload) =>
    set({
      ...initial,
      requestId: payload.requestId,
      phase: 'loading',
      hotkeyLabel: payload.hotkeyLabel,
      text: payload.text,
    }),
  showReady: (payload) =>
    set((state) => {
      if (state.requestId !== payload.requestId) return state
      return {
        ...state,
        phase: 'ready',
        hotkeyLabel: payload.hotkeyLabel,
        text: payload.card.text,
        mode: payload.card.mode,
        jyutping: payload.card.jyutping,
        characters: payload.card.characters,
        words: payload.card.words,
        translation: payload.card.translation,
        translationSource: payload.card.translationSource,
        notice: payload.card.notice,
        error: null,
      }
    }),
  showEmpty: (payload) =>
    set({
      ...initial,
      requestId: payload.requestId,
      phase: 'empty',
      hotkeyLabel: payload.hotkeyLabel,
      error: payload.message,
    }),
  showError: (payload) =>
    set({
      ...initial,
      requestId: payload.requestId,
      phase: 'error',
      hotkeyLabel: payload.hotkeyLabel,
      text: payload.text,
      error: payload.message,
    }),
  setPlayback: (playback, activeRate, playbackError) => set({ playback, activeRate, playbackError }),
}))
