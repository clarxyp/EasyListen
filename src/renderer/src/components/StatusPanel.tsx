import { BirdLogo } from './BirdLogo'
import { Hotkey } from './Hotkey'

export function EmptyState({ message, hotkeyLabel, onSample }: { message: string; hotkeyLabel: string; onSample: () => void }) {
  return (
    <div className="flex flex-col items-center text-center">
      <BirdLogo className="mb-3 h-20 w-20" />
      <p className="text-[15px] leading-6 text-zinc-600">{message}</p>
      <div className="mt-3">
        <Hotkey label={hotkeyLabel} />
      </div>
      <button
        type="button"
        className="no-drag mt-4 inline-flex items-center rounded-full bg-zinc-900 px-3 py-1.5 text-[13px] font-medium text-white hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        onClick={onSample}
      >
        Try a sample
      </button>
    </div>
  )
}

export function ErrorState({ message, text, onSample }: { message: string; text: string; onSample: () => void }) {
  return (
    <div>
      {text ? (
        <p lang="zh" className="mb-2 text-[18px] font-medium leading-7 text-zinc-950">
          {text}
        </p>
      ) : null}
      <p className="text-[14px] leading-6 text-zinc-600">{message}</p>
      <button
        type="button"
        className="no-drag mt-4 inline-flex items-center rounded-full bg-zinc-100 px-3 py-1.5 text-[13px] font-medium text-zinc-800 hover:bg-zinc-200"
        onClick={onSample}
      >
        Try a sample
      </button>
    </div>
  )
}
