import type { LessonWord } from '@shared/types'

export function WordList({ words, loading }: { words: LessonWord[]; loading: boolean }) {
  if (!loading && words.length === 0) return null

  return (
    <section className="mt-4 border-t border-zinc-100 pt-3">
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400">Words</h2>
      {loading ? (
        <div className="mt-3 space-y-2">
          <div className="h-4 w-full animate-pulse rounded bg-zinc-100" />
          <div className="h-4 w-4/5 animate-pulse rounded bg-zinc-100" />
        </div>
      ) : (
        <dl className="mt-1 max-h-48 overflow-y-auto">
          {words.map((word) => (
            <div
              key={`${word.start}-${word.text}`}
              className="flex items-start justify-between gap-4 border-b border-zinc-100 py-2 last:border-b-0"
            >
              <dt className="min-w-0">
                <span className="text-[15px] text-zinc-900" lang="zh">
                  {word.text}
                </span>
                {word.jyutping ? (
                  <span lang="yue-Latn" className="mt-0.5 block text-[13px] leading-5 tracking-wide text-jyut-deep">
                    {word.jyutping}
                  </span>
                ) : null}
                {word.gloss ? (
                  <span className="mt-0.5 block text-[14px] leading-5 text-zinc-600">{word.gloss}</span>
                ) : null}
              </dt>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
