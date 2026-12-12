import { useLayoutEffect, useRef } from 'react'
import { POPUP_WINDOW_WIDTH } from '@shared/layout'
import { NOTICE_TRANSLATING } from '@shared/messages'
import { usePopupStore } from '../store/usePopupStore'
import { BirdLogo } from './BirdLogo'
import { CloseIcon } from './icons'
import { PlaybackControls } from './PlaybackControls'
import { SentenceBlock } from './SentenceBlock'
import { EmptyState, ErrorState } from './StatusPanel'
import { WordList } from './WordList'

interface PopupCardProps {
  onClose: () => void
  onSample: () => void
  onPlay: (rate: 'normal' | 'slow') => void
  onStop: () => void
  onCopy: () => Promise<void>
}

/** The visible 420px card. The outer padding leaves room for the shadow inside a transparent window. */
export function PopupCard({ onClose, onSample, onPlay, onStop, onCopy }: PopupCardProps) {
  const frame = useRef<HTMLDivElement>(null)
  const phase = usePopupStore((state) => state.phase)
  const hotkeyLabel = usePopupStore((state) => state.hotkeyLabel)
  const text = usePopupStore((state) => state.text)
  const characters = usePopupStore((state) => state.characters)
  const jyutping = usePopupStore((state) => state.jyutping)
  const translation = usePopupStore((state) => state.translation)
  const notice = usePopupStore((state) => state.notice)
  const words = usePopupStore((state) => state.words)
  const error = usePopupStore((state) => state.error)
  const playback = usePopupStore((state) => state.playback)
  const activeRate = usePopupStore((state) => state.activeRate)
  const playbackError = usePopupStore((state) => state.playbackError)
  const playing = playback === 'playing'

  useLayoutEffect(() => {
    const element = frame.current
    const api = window.easylisten
    if (!element || !api) return
    let last = 0
    const report = () => {
      const height = Math.ceil(element.getBoundingClientRect().height)
      if (height < 40 || Math.abs(height - last) <= 1) return
      last = height
      api.resize(height)
    }
    report()
    const observer = new ResizeObserver(report)
    observer.observe(element)
    return () => observer.disconnect()
  }, [phase, text, translation, notice, words.length, playbackError])

  return (
    <div ref={frame} className="box-border px-4 py-3" style={{ width: POPUP_WINDOW_WIDTH }}>
      <article
        role="dialog"
        aria-label="悅聽 EasyListen"
        className="w-popup overflow-hidden rounded-2xl border border-black/10 bg-white shadow-popup"
      >
        <div className="h-1 bg-jyut" />
        <header className="drag flex items-center justify-between px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <BirdLogo singing={playing} className="h-16 w-16 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span lang="zh-Hant" className="text-[15px] font-semibold tracking-tight text-zinc-800">
                  悅聽
                </span>
                <span className="text-[12px] font-medium text-zinc-500">EasyListen</span>
                <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-jyut-deep">
                  Cantonese
                </span>
              </div>
              <p lang="yue-Latn" className="text-[12px] leading-4 tracking-wide text-jyut-deep">
                Jyut6 Teng1
              </p>
            </div>
          </div>
          <button
            type="button"
            className="no-drag flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            aria-label="Close"
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </header>
        <div className="px-4 pb-4">
          {phase === 'empty' ? <EmptyState message={error ?? 'Highlight Chinese text, then press the shortcut.'} hotkeyLabel={hotkeyLabel} onSample={onSample} /> : null}
          {phase === 'error' ? <ErrorState message={error ?? 'Something went wrong while reading that text.'} text={text} onSample={onSample} /> : null}
          {phase === 'loading' || phase === 'ready' ? (
            <>
              <SentenceBlock
                text={text}
                characters={characters}
                jyutping={jyutping}
                notice={notice}
                loading={phase === 'loading'}
              />
              <PlaybackControls
                disabled={phase !== 'ready'}
                playback={playback}
                activeRate={activeRate}
                playbackError={playbackError}
                onPlay={onPlay}
                onStop={onStop}
                onCopy={onCopy}
              />
              {translation ? (
                <p lang="en" aria-live="polite" className="mt-3 text-[15px] leading-6 text-zinc-700">
                  {translation}
                </p>
              ) : notice === NOTICE_TRANSLATING ? (
                <div className="mt-3 h-4 w-4/5 animate-pulse rounded bg-zinc-100" />
              ) : null}
              <WordList words={words} loading={phase === 'loading'} />
            </>
          ) : null}
        </div>
      </article>
    </div>
  )
}
