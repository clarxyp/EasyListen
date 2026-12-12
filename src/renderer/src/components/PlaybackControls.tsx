import { useEffect, useState } from 'react'
import type { PlaybackRate } from '@shared/types'
import type { PlaybackStatus } from '../store/usePopupStore'
import { CopyIcon, PlayIcon, SlowIcon, StopIcon } from './icons'

interface PlaybackControlsProps {
  disabled: boolean
  playback: PlaybackStatus
  activeRate: PlaybackRate | null
  playbackError: string | null
  onPlay: (rate: PlaybackRate) => void
  onStop: () => void
  onCopy: () => Promise<void>
}

export function PlaybackControls({
  disabled,
  playback,
  activeRate,
  playbackError,
  onPlay,
  onStop,
  onCopy,
}: PlaybackControlsProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1200)
    return () => clearTimeout(timer)
  }, [copied])

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="no-drag inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-3 py-1.5 text-[13px] font-medium text-white hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-40"
          disabled={disabled || playback === 'loading'}
          aria-pressed={playback === 'playing' && activeRate === 'normal'}
          onClick={() => onPlay('normal')}
        >
          <PlayIcon />
          {playback === 'playing' && activeRate === 'normal' ? 'Playing' : 'Play'}
        </button>
        <button
          type="button"
          className="no-drag inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1.5 text-[13px] font-medium text-zinc-800 hover:bg-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-40"
          disabled={disabled || playback === 'loading'}
          aria-pressed={playback === 'playing' && activeRate === 'slow'}
          onClick={() => onPlay('slow')}
        >
          <SlowIcon />
          Slow
        </button>
        <button
          type="button"
          className="no-drag inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1.5 text-[13px] font-medium text-zinc-800 hover:bg-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-40"
          disabled={disabled || (playback !== 'playing' && playback !== 'loading')}
          onClick={onStop}
        >
          <StopIcon />
          Stop
        </button>
        <button
          type="button"
          className="no-drag inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1.5 text-[13px] font-medium text-zinc-800 hover:bg-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-40"
          disabled={disabled}
          onClick={() => {
            void onCopy().then(() => setCopied(true))
          }}
        >
          <CopyIcon />
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      {playbackError ? <p className="mt-2 text-[12px] leading-5 text-zinc-400">{playbackError}</p> : null}
    </div>
  )
}
