import { useEffect, useRef } from 'react'
import { ui, type Option } from '../script'
import { useTour } from '../choreo/Tour'

/** Picking an option swaps Wally's UI; keyboard focus follows to the new options instead of falling to <body>. */
let handoff = false
/** Call before an action that will swap the options (e.g. Enter). */
export const handFocus = () => {
  handoff = true
}

const isExit = (o: Option) => o.do === 'skip' || o.do === 'browse'

/**
 * A beat's options. Ways out (Skip / Just browse) are there from the first
 * frame; the ways forward appear once Wally has finished the line.
 * With no way out in the script, a plain "Skip" is added.
 */
export function Options({ options = [], ready, className }: { options?: Option[]; ready: boolean; className?: string }) {
  const { act, dispatch } = useTour()
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!handoff) return
    handoff = false
    const a = document.activeElement
    if (a && a !== document.body && a.isConnected) return
    // focus the group itself: Enter then means "next" (global handler), Tab reaches the options
    box.current?.focus({ preventScroll: true })
  }, [])
  const pick = (fn: () => void) => () => {
    handoff = true
    fn()
  }
  const forward = options.filter((o) => !isExit(o))
  const exits = options.filter(isExit)
  return (
    <div ref={box} tabIndex={-1} className={['options', className].filter(Boolean).join(' ')} role="group">
      {forward.map((o) => (
        <button
          key={o.label}
          type="button"
          className="chip opt"
          data-primary={o.primary ? '' : undefined}
          data-shown={ready ? '' : undefined}
          tabIndex={ready ? 0 : -1}
          aria-hidden={!ready}
          onClick={pick(() => act(o))}
        >
          {o.label}
        </button>
      ))}
      {exits.length
        ? exits.map((o) => (
            <button key={o.label} type="button" className="chip" onClick={pick(() => act(o))}>
              {o.label}
            </button>
          ))
        : (
            <button type="button" className="chip" onClick={pick(() => dispatch({ type: 'skip' }))}>
              {ui.skip}
            </button>
          )}
    </div>
  )
}

/** The option Enter triggers: the primary one, else the first forward one. */
export function primaryOf(options: Option[] = []): Option | undefined {
  return options.find((o) => o.primary) ?? options.find((o) => !isExit(o))
}
