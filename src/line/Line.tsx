import { Fragment, useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react'
import { HeroAnim, useHero } from '../engine/HeroAnim'
import { buildSchedule, type AnimId, type Schedule } from '../engine/timing'
import { useReducedMotion } from '../engine/useReducedMotion'
import { useQuiet } from '../choreo/activity'
import { ui } from '../script'
import { useSettings } from '../settings'
import { parseLine, type LineToken } from './parse'
import './line.css'

const ANIM: Record<string, AnimId> = { fill: 'a2', fade: 'b1', none: 'none' }
const ms = (n: number | undefined) => `${Math.round(n ?? 0)}ms`

interface Props {
  text: string
  /** Wait for the page to be still before speaking (Lead / Guide / Co-Lead). Default true. */
  gate?: boolean
  /** Hold the line (un-inked) until this turns true, e.g. a caption scrolling into view. */
  ready?: boolean
  /** Show it complete right now. */
  rush?: boolean
  onDone?: () => void
  className?: string
}

/**
 * One line of Wally. Words keep their place from the first frame (no reflow),
 * the animation never takes pointer events, and with reduced motion the line
 * is simply there. Screen readers get the text from the tour's live region,
 * so the animated copy is aria-hidden.
 */
export function Line({ text, gate = true, ready = true, rush = false, onDone, className }: Props) {
  const { anim: style, tune } = useSettings()
  const reduced = useReducedMotion()
  const anim = ANIM[style]
  const tokens = useMemo(() => parseLine(text), [text])
  const final = reduced || anim === 'none' || rush
  const quiet = useQuiet(ui.timing.quietMs, gate && !final)
  const play = final || (quiet && ready)
  const schedule = useMemo(() => buildSchedule(tokens, anim, tune), [tokens, anim, tune])

  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    if (!play) return
    if (final) return void done.current?.()
    const id = window.setTimeout(() => done.current?.(), schedule.total)
    return () => window.clearTimeout(id)
  }, [play, final, schedule])

  const cls = ['line', className].filter(Boolean).join(' ')
  if (!play) {
    return (
      <div className={cls} data-wait={style} aria-hidden="true">
        <Words tokens={tokens} />
      </div>
    )
  }
  return (
    <div className={cls} aria-hidden="true">
      <HeroAnim tokens={tokens} anim={anim} tune={tune} skipped={final}>
        <TimedWords tokens={tokens} />
      </HeroAnim>
    </div>
  )
}

function TimedWords({ tokens }: { tokens: LineToken[] }) {
  return <Words tokens={tokens} schedule={useHero().schedule} />
}

function Words({ tokens, schedule }: { tokens: LineToken[]; schedule?: Schedule | null }) {
  const parts: ReactNode[] = []
  let word: ReactNode[] = []
  const flush = (k: number) => {
    if (word.length) parts.push(<span key={`w${k}`} className="word">{word}</span>)
    word = []
  }
  tokens.forEach((tok, n) => {
    const prev = tokens[n - 1]
    if (n > 0 && !tok.glue) {
      flush(n)
      parts.push(prev && prev.block !== tok.block ? <br key={`b${n}`} /> : <Fragment key={`s${n}`}> </Fragment>)
    }
    const tt = schedule?.toks[tok.i]
    const inner = (
      <span className="tok" data-i={tok.i} data-role={tok.role} style={{ '--d': ms(tt?.d), '--dur': ms(tt?.dur) } as CSSProperties}>
        <span className="tt">{tok.text}</span>
      </span>
    )
    word.push(
      tok.role === 'tag' ? (
        <span
          key={tok.i}
          className="em"
          data-chip=""
          style={
            {
              '--d': ms(tt?.d),
              '--dur': ms(tt?.dur),
              '--acc-d': ms(tt?.acc),
              '--acc-dur': ms(schedule?.accDur),
            } as CSSProperties
          }
        >
          {inner}
        </span>
      ) : (
        <Fragment key={tok.i}>{inner}</Fragment>
      ),
    )
  })
  flush(tokens.length)
  return <>{parts}</>
}
