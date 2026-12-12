/** Renders "Ctrl + Shift + L" as separate keys. */
export function Hotkey({ label }: { label: string }) {
  const keys = label.split(/\s+\+\s+/).filter(Boolean)
  return (
    <span className="inline-flex items-center gap-1">
      {keys.map((key, index) => (
        <span key={key} className="inline-flex items-center gap-1">
          {index > 0 ? <span className="text-zinc-300">+</span> : null}
          <kbd className="rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600 shadow-[0_1px_0_rgba(0,0,0,0.04)]">
            {key}
          </kbd>
        </span>
      ))}
    </span>
  )
}
