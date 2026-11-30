import { useEffect, useRef, useState, type FormEvent } from 'react'
import { matchChat } from '../choreo/chatMatch'
import { getStop, plain, tourStops } from '../choreo/model'
import { useTour, WALLY_UI } from '../choreo/Tour'
import { Line } from '../line/Line'
import { fill, tour, ui, type ChatEntry } from '../script'

type Item =
  | { id: number; who: 'you'; text: string }
  | { id: number; who: 'wally'; text: string; entry?: ChatEntry; suggest?: string[]; offer?: boolean }

let uid = 0

/**
 * Ask Wally. Top: where the tour stands. Below: a transcript, not chat bubbles —
 * your question in grey, Wally's answer in ink, buttons underneath.
 */
export function ChatPanel({ setThinking }: { setThinking: (b: boolean) => void }) {
  const { state, dispatch, resume } = useTour()
  const [items, setItems] = useState<Item[]>([])
  const [q, setQ] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  /** Answers already said: they don't replay when the panel reopens. */
  const said = useRef(new Set<number>())

  // First open: offer to pick up the tour, once. Ignoring it is an answer.
  useEffect(() => {
    if (!state.chat) return
    input.current?.focus()
    if (!state.offered) {
      dispatch({ type: 'offered' })
      if (state.status === 'paused' || state.status === 'browsing') {
        const text = state.status === 'paused' ? ui.chat.offerResume : ui.chat.offerStart
        setItems((it) => [...it, { id: ++uid, who: 'wally', text, offer: true }])
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.chat])

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' })
  }, [items])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  if (!state.chat) return null

  const ask = (text: string) => {
    const t = text.trim()
    if (!t) return
    // an unanswered offer is dropped once the visitor asks something else
    setItems((it) => [...it.filter((x) => !(x.who === 'wally' && x.offer)), { id: ++uid, who: 'you', text: t }])
    setQ('')
    setThinking(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setThinking(false)
      const e = matchChat(t)
      setItems((it) => [
        ...it,
        e
          ? { id: ++uid, who: 'wally', text: e.answer, entry: e, suggest: e.suggest }
          : { id: ++uid, who: 'wally', text: ui.chat.fallback, suggest: ui.chat.suggestions },
      ])
    }, 520)
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    ask(q)
  }
  const last = items[items.length - 1]

  return (
    <aside id="ask-wally" className="chat" aria-label={ui.chat.title} {...{ [WALLY_UI]: '' }}>
      <header className="chat-head">
        <h2 className="chat-title">{ui.chat.title}</h2>
        <button type="button" className="chip" onClick={() => dispatch({ type: 'chat', open: false })}>
          {ui.chat.close}
        </button>
      </header>

      <TourCard onResume={resume} />

      <div className="chat-log" ref={log} role="log" aria-live="polite">
        {items.map((it) =>
          it.who === 'you' ? (
            <p key={it.id} className="chat-q">
              <span className="sr-only">{ui.chat.you}: </span>
              {it.text}
            </p>
          ) : (
            <div key={it.id} className="chat-a">
              <span className="sr-only">{plain(it.text)}</span>
              <Line
                text={it.text}
                gate={false}
                rush={it !== last || said.current.has(it.id)}
                onDone={() => said.current.add(it.id)}
                className="chat-line"
              />
              <div className="chat-actions">
                {it.offer && (
                  <button type="button" className="chip" data-primary="" onClick={state.status === 'paused' ? resume : () => dispatch({ type: 'restart' })}>
                    {ui.chat.offerYes}
                  </button>
                )}
                {it.entry?.miniTour && (
                  <button
                    type="button"
                    className="chip"
                    data-primary=""
                    onClick={() => dispatch({ type: 'miniTour', stops: it.entry!.miniTour!.stops })}
                  >
                    {it.entry.miniTour.label}
                  </button>
                )}
                {it.suggest?.map((s) => (
                  <button key={s} type="button" className="chip" onClick={() => ask(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ),
        )}
      </div>

      <form className="chat-form" onSubmit={submit}>
        <input
          ref={input}
          className="chat-input"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={ui.chat.placeholder}
          aria-label={ui.chat.placeholder}
        />
        <button type="submit" className="chip" data-primary="" disabled={!q.trim()}>
          {ui.chat.send}
        </button>
      </form>
    </aside>
  )
}

/** "Tour paused · Stop 2 of 4 · About" + Resume / Start over / Jump to… */
function TourCard({ onResume }: { onResume: () => void }) {
  const { state, dispatch } = useTour()
  const [jump, setJump] = useState(false)
  const stop = getStop(state.stop)
  const n = state.route.indexOf(state.stop) + 1
  const vars = { n, total: state.route.length, name: stop.name, stops: tourStops.length, min: tour.minutes }
  const s = ui.status
  const text =
    state.status === 'paused' ? fill(s.paused, vars) : state.status === 'done' ? s.done : state.status === 'touring' ? fill(s.touring, vars) : fill(s.notStarted, vars)

  return (
    <section className="tour-card" aria-label={text}>
      <p className="tour-card-text">{text}</p>
      <div className="tour-card-actions">
        {state.status === 'paused' && (
          <button type="button" className="chip" data-primary="" onClick={onResume}>
            {s.resume}
          </button>
        )}
        {state.status === 'intro' || state.status === 'browsing' ? (
          <button type="button" className="chip" data-primary="" onClick={() => dispatch({ type: 'restart' })}>
            {s.start}
          </button>
        ) : (
          <button type="button" className="chip" onClick={() => dispatch({ type: 'restart' })}>
            {s.startOver}
          </button>
        )}
        <button type="button" className="chip" aria-expanded={jump} onClick={() => setJump((j) => !j)}>
          {s.jumpTo}
        </button>
      </div>
      {jump && (
        <div className="tour-card-jump">
          {tourStops.map((id) => (
            <button key={id} type="button" className="chip" onClick={() => dispatch({ type: 'jumpTo', stop: id })}>
              {getStop(id).n} · {getStop(id).name}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
