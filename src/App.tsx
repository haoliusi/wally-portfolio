import { useEffect, useRef, useState } from 'react'
import { getBeat, plain } from './choreo/model'
import { Tour, useTour } from './choreo/Tour'
import { DevPanel } from './dev/DevPanel'
import { ChatPanel } from './modes/ChatPanel'
import { Guide } from './modes/Guide'
import { IdleDock } from './modes/Idle'
import { Lead } from './modes/Lead'
import { RestartButton, SkipTour } from './modes/TourControls'
import { handFocus, primaryOf } from './modes/Options'
import { Page } from './page/Page'
import { Settings } from './settings'
import './modes/modes.css'

export default function App() {
  return (
    <Settings>
      <Tour>
        <Site />
      </Tour>
    </Settings>
  )
}

const DEV_KEY = 'wally.devOpen'

function Site() {
  const { state, dispatch, act } = useTour()
  const [thinking, setThinking] = useState(false)
  const [dev, setDev] = useState(() => localStorage.getItem(DEV_KEY) === '1')
  const dock = useRef<HTMLButtonElement>(null)
  const ref = useRef(state)
  ref.current = state

  useEffect(() => localStorage.setItem(DEV_KEY, dev ? '1' : '0'), [dev])

  // The tour starts at the top of the page.
  useEffect(() => {
    history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
  }, [])

  // Keyboard: Enter next · Esc step back / close · ⌘K Ask Wally · ` dev panel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = ref.current
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        dispatch({ type: 'chat', open: !s.chat })
        return
      }
      const t = e.target instanceof Element ? e.target : null
      if (e.key === 'Escape') {
        if (s.chat) dispatch({ type: 'chat', open: false })
        else if (s.mode !== 'idle') dispatch({ type: 'demote' })
        return
      }
      if (t?.closest('input, textarea, select, [contenteditable]')) return
      if (e.key === '`') return setDev((d) => !d)
      if (e.key !== 'Enter' || e.metaKey || e.ctrlKey || e.altKey) return
      if (t?.closest('button, a') || s.mode === 'idle') return
      e.preventDefault()
      if (!s.lineDone) return dispatch({ type: 'rush' })
      if (s.aside) return dispatch({ type: 'clearAside' })
      const o = primaryOf(getBeat(s.beat).options)
      handFocus()
      if (o) act(o)
      else dispatch({ type: 'next' })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dispatch, act])

  // Closing the chat puts focus back on Wally.
  const wasOpen = useRef(false)
  useEffect(() => {
    if (wasOpen.current && !state.chat) dock.current?.focus()
    wasOpen.current = state.chat
  }, [state.chat])

  const live = state.mode === 'idle' ? '' : plain(state.aside ?? getBeat(state.beat).text)

  return (
    <div className="site" data-mode={state.mode}>
      <Lead />
      <Guide />
      <Page />
      <IdleDock ref={dock} thinking={thinking} />
      <SkipTour />
      <RestartButton />
      <ChatPanel setThinking={setThinking} />
      {/* Screen readers hear every line Wally says, once, politely. */}
      <div className="sr-only" aria-live="polite">
        {live}
      </div>
      <DevPanel open={dev} setOpen={setDev} />
    </div>
  )
}
