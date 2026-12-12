import { useEffect } from 'react'
import { PopupCard } from './components/PopupCard'
import { useLessonSession } from './hooks/useLessonSession'

export function App() {
  const session = useLessonSession()

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') session.hide()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [session.hide])

  if (!window.easylisten) {
    return <p className="p-4 text-sm text-zinc-600">Open EasyListen with npm run dev.</p>
  }

  return (
    <PopupCard
      onClose={session.hide}
      onSample={session.trySample}
      onPlay={session.play}
      onStop={session.stop}
      onCopy={session.copy}
    />
  )
}
