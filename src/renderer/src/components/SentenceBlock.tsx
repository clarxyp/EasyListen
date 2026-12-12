import { NOTICE_TRANSLATING } from '@shared/messages'
import type { CharacterReading } from '@shared/types'

interface SentenceBlockProps {
  text: string
  characters: CharacterReading[]
  jyutping: string
  notice: string | null
  loading: boolean
}

/**
 * Chinese characters are separate spans so a later version can mark the one being spoken.
 * Hovering a character shows its syllable. This version does not highlight or animate them.
 */
export function SentenceBlock({ text, characters, jyutping, notice, loading }: SentenceBlockProps) {
  const status = notice === NOTICE_TRANSLATING ? null : notice

  return (
    <div>
      <p lang="zh" className="max-h-36 overflow-y-auto text-[22px] font-medium leading-8 text-zinc-950">
        {characters.length > 0
          ? characters.map((item) => (
              <span key={item.index} data-index={item.index} title={item.jyutping ?? undefined}>
                {item.char}
              </span>
            ))
          : text}
      </p>
      {loading || !jyutping ? (
        <div className="mt-3 h-4 w-4/5 animate-pulse rounded bg-zinc-100" />
      ) : (
        <p lang="yue-Latn" className="mt-2 text-[15px] leading-6 tracking-wide text-jyut-deep">
          {jyutping}
        </p>
      )}
      {status ? <p className="mt-2 text-[12px] leading-5 text-zinc-400">{status}</p> : null}
    </div>
  )
}
