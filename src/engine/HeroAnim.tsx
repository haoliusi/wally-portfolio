import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import type { Token } from './script'
import { buildSchedule, buildSweepSchedule, type AnimId, type Schedule, type Tuning } from './timing'
import { useReducedMotion } from './useReducedMotion'

interface Ctx {
  anim: AnimId
  tokens: Token[]
  schedule: Schedule | null
  final: boolean
  /** B2: how many characters are visible. */
  typed: number
  /** B2: show the caret. */
  caret: boolean
}

const HeroCtx = createContext<Ctx | null>(null)
export function useHero() {
  const c = useContext(HeroCtx)
  if (!c) throw new Error('useHero outside <HeroAnim>')
  return c
}

interface Props {
  tokens: Token[]
  anim: AnimId
  tune: Tuning
  /** Skip pressed: jump to the end state. */
  skipped: boolean
  /** Called when the visitor starts interacting (we then finish the animation for them). */
  onInteract?: () => void
  className?: string
  children: ReactNode
}

/**
 * Owns the timeline for one run of one design × animation.
 * Re-mount it (change `key`) to replay.
 *
 * Most animations are plain CSS animations with per-token delays (cheap and
 * smooth). Only B2 needs a JS clock, to move the caret.
 */
export function HeroAnim({ tokens, anim, tune, skipped, onInteract, className, children }: Props) {
  const reduced = useReducedMotion()
  const final = skipped || reduced || anim === 'none'
  const rootRef = useRef<HTMLDivElement>(null)

  // A3 needs layout, everything else is known up front.
  const staticSchedule = useMemo(
    () => (anim === 'a3' ? null : buildSchedule(tokens, anim, tune)),
    [tokens, anim, tune],
  )
  const [sweep, setSweep] = useState<Schedule | null>(null)
  const schedule = anim === 'a3' ? sweep : staticSchedule

  useLayoutEffect(() => {
    if (anim !== 'a3' || final) return
    let alive = true
    document.fonts.ready.then(() => {
      if (!alive || !rootRef.current) return
      const els = rootRef.current.querySelectorAll<HTMLElement>('[data-i] > .tt')
      const boxes = Array.from(els).map((el) => {
        const r = el.getBoundingClientRect()
        return { x: r.left, y: r.top, w: r.width, h: r.height }
      })
      if (boxes.length === tokens.length) setSweep(buildSweepSchedule(tokens, boxes, tune))
    })
    return () => {
      alive = false
    }
  }, [anim, final, tokens, tune])

  // B2 clock
  const [typed, setTyped] = useState(0)
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (anim !== 'b2' || final || !schedule) return
    const times = schedule.reveal
    const t0 = performance.now()
    let n = 0
    let raf = 0
    const tick = () => {
      const el = performance.now() - t0
      let m = n
      while (m < times.length && times[m] <= el) m++
      if (m !== n) {
        n = m
        setTyped(m)
      }
      if (m < times.length) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [anim, final, schedule])

  useEffect(() => {
    if (final || !schedule) return
    const id = window.setTimeout(() => setDone(true), schedule.total + 1200)
    return () => window.clearTimeout(id)
  }, [final, schedule])

  const totalChars = useMemo(() => tokens.reduce((n, t) => n + Array.from(t.text).length, 0), [tokens])

  const ctx: Ctx = {
    anim,
    tokens,
    schedule,
    final,
    typed: final ? totalChars : typed,
    caret: anim === 'b2' && !final && !done,
  }

  const style = { '--light': `hsl(45 5% ${tune.light}%)` } as CSSProperties

  return (
    <HeroCtx.Provider value={ctx}>
      <div
        ref={rootRef}
        className={['hero-anim', className].filter(Boolean).join(' ')}
        data-anim={anim}
        data-final={final ? '' : undefined}
        data-ready={anim !== 'a3' || sweep ? '' : undefined}
        style={style}
        // Interacting never waits for the animation: the moment a visitor
        // reaches for something, we land on the final state.
        onPointerDownCapture={(e) => {
          if (!final && (e.target as Element).closest('button, a')) onInteract?.()
        }}
        onFocusCapture={(e) => {
          if (!final && (e.target as Element).matches(':focus-visible')) onInteract?.()
        }}
      >
        {children}
      </div>
    </HeroCtx.Provider>
  )
}
