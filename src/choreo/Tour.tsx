import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react'
import { ui, type Option } from '../script'
import { GAPS } from '../page/layout'
import { useReducedMotion } from '../engine/useReducedMotion'
import { installActivity, onUserScroll } from './activity'
import { gapEl, gapOf, getBeat, nearestStop, sectionEl, sectionOf } from './model'
import { initial, reducer, type Event, type State } from './reducer'

interface Ctx {
  state: State
  dispatch: (e: Event) => void
  act: (o: Option) => void
  /** Resume from the stop nearest to what the visitor is looking at. */
  resume: () => void
}

const TourCtx = createContext<Ctx | null>(null)
export function useTour() {
  const c = useContext(TourCtx)
  if (!c) throw new Error('useTour outside <Tour>')
  return c
}

/** Anything Wally renders is marked so clicks on it don't count as "the visitor took over". */
export const WALLY_UI = 'data-wally-ui'

export function Tour({ children }: { children: ReactNode }) {
  const [state, send] = useReducer(reducer, initial)
  const dispatch = send
  const ref = useRef(state)
  ref.current = state
  const reduced = useReducedMotion()

  const act = useCallback((o: Option) => dispatch({ type: 'option', option: o }), [])
  const resume = useCallback(() => dispatch({ type: 'resume', at: nearestStop(ref.current.route) }), [])

  useEffect(installActivity, [])

  // ── Wally moves the page to what he's talking about (programmatic: not a visitor scroll) ──
  useEffect(() => {
    if (state.status !== 'touring' || state.mode === 'idle') return
    const b = getBeat(state.beat)
    const vh = window.innerHeight
    const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth'
    if (state.mode === 'colead') {
      const el = gapEl(gapOf(b, GAPS))
      if (!el) return
      const r = el.getBoundingClientRect()
      const off = r.top + r.height / 2 - vh / 2
      if (Math.abs(off) > vh * 0.08) window.scrollBy({ top: off, behavior })
      return
    }
    const el = sectionEl(sectionOf(b))
    if (!el) return
    const r = el.getBoundingClientRect()
    const top = state.mode === 'lead' ? 0 : Math.min(96, Math.max(24, (vh - r.height) / 2))
    const wellPlaced = r.top > -r.height * 0.25 && r.top < vh * 0.4 && r.bottom > vh * 0.45
    if (!wellPlaced) window.scrollBy({ top: r.top - top, behavior })
  }, [state.beat, state.mode, state.status, state.take, reduced])

  // A burst of scroll events must cause one step, not several: wait for the render.
  const busy = useRef(false)
  useEffect(() => {
    busy.current = false
  }, [state])

  // ── The visitor scrolls: Wally steps back, or (Co-Lead) follows them into the next block ──
  useEffect(
    () =>
      onUserScroll((dir) => {
        const s = ref.current
        if (busy.current || s.chat || s.mode === 'idle') return
        const dispatch = (e: Event) => {
          busy.current = true
          send(e)
        }
        const b = getBeat(s.beat)
        const vh = window.innerHeight
        // a beat that moves on by itself: scrolling down moves it on sooner
        if (b.advance !== undefined && s.mode !== 'colead') {
          if (dir > 0) dispatch({ type: 'next' })
          return
        }
        if (s.mode === 'lead') return dispatch({ type: 'demote' })
        if (s.mode === 'guide') return
        // Co-Lead: scrolling is how the visitor moves on — or back
        const gap = gapOf(b, GAPS)
        if (dir < 0) {
          const g = gapEl(gap)?.getBoundingClientRect()
          if (g && g.top + g.height / 2 > vh * 0.7) dispatch({ type: 'prev' })
          return
        }
        const sec = gap === 'end' ? null : sectionEl(gap)?.getBoundingClientRect()
        if (sec && sec.top < vh * 0.5 && sec.bottom > vh * 0.3) dispatch({ type: 'next' })
      }),
    [],
  )

  // ── The visitor clicks the page (not Wally): Lead steps back to Guide ──
  useEffect(() => {
    const on = (e: PointerEvent) => {
      const s = ref.current
      if (s.mode !== 'lead' || getBeat(s.beat).advance !== undefined) return
      if ((e.target as Element | null)?.closest(`[${WALLY_UI}]`)) return
      dispatch({ type: 'demote' })
    }
    window.addEventListener('pointerdown', on)
    return () => window.removeEventListener('pointerdown', on)
  }, [])

  // ── Beats with a numeric `advance` move on by themselves once the line is said ──
  useEffect(() => {
    if (state.status !== 'touring' || state.mode === 'idle' || state.aside || !state.lineDone) return
    const ms = getBeat(state.beat).advance
    if (typeof ms !== 'number') return
    const id = window.setTimeout(() => dispatch({ type: 'next' }), ms)
    return () => window.clearTimeout(id)
  }, [state.beat, state.mode, state.status, state.aside, state.lineDone])

  // ── A Resume aside stays briefly, then the stop's line plays ──
  useEffect(() => {
    if (!state.aside || !state.lineDone) return
    const id = window.setTimeout(() => dispatch({ type: 'clearAside' }), ui.timing.asideMs)
    return () => window.clearTimeout(id)
  }, [state.aside, state.lineDone])

  const value = useMemo(() => ({ state, dispatch, act, resume }), [state, act, resume])
  return <TourCtx.Provider value={value}>{children}</TourCtx.Provider>
}
