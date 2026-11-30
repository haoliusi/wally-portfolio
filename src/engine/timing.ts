import { chars, type Token } from './script'

export type AnimId = 'none' | 'a1' | 'a2' | 'a3' | 'b1' | 'b2'

export interface Tuning {
  /** Speed multiplier. 1 = default, 2 = twice as fast. Does not scale punctuation pauses. */
  speed: number
  /** Base punctuation pause in ms (a period gets the full value, a comma ~half). */
  pause: number
  /** Lightness (%) of the "un-inked" grey used by the fill animations. */
  light: number
}

export interface TokTime {
  /** Delay (ms) before this token starts animating. */
  d: number
  /** Duration (ms) of the token-level animation. */
  dur: number
  /** Per-character start times (A1 fill, B2 reveal). */
  chars: number[]
  /** Duration of each character's fill (A1). */
  cdur: number
  /** Accent (tag colour / mark) delay, A modes only. */
  acc?: number
  /** A3 only: measured word width in px. */
  w?: number
}

export interface Schedule {
  toks: TokTime[]
  /** When the last word is fully inked / visible. */
  fillEnd: number
  accDur: number
  /** When everything (incl. accents) is finished. */
  total: number
  /** B2: reveal time of every character, in global reading order. */
  reveal: number[]
  /** Global index of each token's first character. */
  charStart: number[]
}

/** Constants, all in ms at speed 1. Documented in README. */
export const T = {
  lead: 300, // quiet beat before anything moves
  blockGap: 1.2, // × pause, between blocks (e.g. greeting -> sentence)
  a1: { step: 32, fill: 280 },
  a2: { step: 120, fill: 460 },
  a3: { pxPerMs: 1.1, edge: 140, lineGap: 60 },
  b1: { step: 100, rise: 600 },
  b2: { char: 56, jitter: 0.3, space: 1.1, beforeKey: 0.3, hesitate: 0.05 },
  accent: { after: 120, stagger: 90, dur: 520 },
}

/** Pause after a word/char that ends with punctuation. */
export function punctPause(text: string, pause: number): number {
  if (/[.!?…]$/.test(text) || /^[—–]$/.test(text)) return pause
  if (/[,;:]$/.test(text)) return pause * 0.55
  return 0
}

/** Small seeded PRNG so a replay feels human but the tuner stays comparable. */
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

export function buildSchedule(tokens: Token[], anim: AnimId, tune: Tuning, seed = 7): Schedule {
  const s = tune.speed
  const P = tune.pause
  const r = rng(seed)
  const toks: TokTime[] = []
  const charStart: number[] = []
  const reveal: number[] = []
  let gc = 0
  let t = T.lead

  tokens.forEach((tok, k) => {
    const prev = tokens[k - 1]
    if (prev && prev.block !== tok.block) t += P * T.blockGap
    const cs = chars(tok.text)
    charStart.push(gc)
    gc += cs.length
    const times: number[] = []

    switch (anim) {
      case 'a1': {
        const step = T.a1.step / s
        for (const c of cs) {
          times.push(t)
          t += step + punctPause(c, P)
        }
        t += step // the space
        toks.push({ d: times[0], dur: 0, chars: times, cdur: T.a1.fill / s })
        break
      }
      case 'a2': {
        toks.push({ d: t, dur: T.a2.fill / s, chars: [], cdur: 0 })
        t += T.a2.step / s + punctPause(tok.text, P)
        break
      }
      case 'b1': {
        toks.push({ d: t, dur: T.b1.rise / s, chars: [], cdur: 0 })
        t += T.b1.step / s + punctPause(tok.text, P)
        break
      }
      case 'b2': {
        const base = T.b2.char / s
        // a short "thinking" beat before the important words
        if (prev && tok.role !== 'connector' && prev.role === 'connector') t += P * T.b2.beforeKey
        cs.forEach((c, j) => {
          times.push(t)
          reveal.push(t)
          const jitter = 1 - T.b2.jitter + r() * T.b2.jitter * 2
          const flow = j === 0 ? 1.15 : 1 - Math.min(j, 6) * 0.025 // first key slower, then rolls
          t += base * jitter * flow
          if (r() < T.b2.hesitate) t += (110 + r() * 120) / s
          const pp = punctPause(c, P)
          t += c === '.' || c === '!' || c === '?' ? pp * 1.5 : pp === 0 ? 0 : P
        })
        t += base * T.b2.space * (0.8 + r() * 0.4)
        toks.push({ d: times[0], dur: 0, chars: times, cdur: 0 })
        break
      }
      default:
        toks.push({ d: 0, dur: 0, chars: [], cdur: 0 })
    }
  })

  return finish(tokens, anim, toks, tune, charStart, reveal)
}

/** A3: schedule from measured word boxes so the sweep moves at a constant speed per line. */
export interface Box {
  x: number
  y: number
  w: number
  h: number
}

export function buildSweepSchedule(tokens: Token[], boxes: Box[], tune: Tuning): Schedule {
  const s = tune.speed
  const v = T.a3.pxPerMs * s
  const E = T.a3.edge
  const toks: TokTime[] = []
  let t = T.lead
  let i = 0
  while (i < tokens.length) {
    // collect one visual line (same block, same row)
    const start = i
    const y0 = boxes[i].y + boxes[i].h / 2
    while (
      i + 1 < tokens.length &&
      tokens[i + 1].block === tokens[start].block &&
      Math.abs(boxes[i + 1].y + boxes[i + 1].h / 2 - y0) < boxes[start].h / 2
    )
      i++
    const x0 = boxes[start].x
    for (let k = start; k <= i; k++) {
      const b = boxes[k]
      toks.push({ d: t + (b.x - x0) / v, dur: (b.w + E) / v, chars: [], cdur: 0, w: b.w })
    }
    const lineW = boxes[i].x + boxes[i].w - x0
    t += lineW / v + T.a3.lineGap / s
    i++
    if (i < tokens.length && tokens[i].block !== tokens[i - 1].block) t += tune.pause * T.blockGap
  }
  const charStart: number[] = []
  let gc = 0
  for (const tok of tokens) {
    charStart.push(gc)
    gc += chars(tok.text).length
  }
  return finish(tokens, 'a3', toks, tune, charStart, [])
}

function finish(
  tokens: Token[],
  anim: AnimId,
  toks: TokTime[],
  tune: Tuning,
  charStart: number[],
  reveal: number[],
): Schedule {
  let fillEnd = 0
  toks.forEach((tt) => {
    const end = tt.chars.length ? tt.chars[tt.chars.length - 1] + tt.cdur : tt.d + tt.dur
    fillEnd = Math.max(fillEnd, end)
  })
  const accDur = T.accent.dur / tune.speed
  let total = fillEnd
  if (anim === 'a1' || anim === 'a2' || anim === 'a3') {
    let n = 0
    tokens.forEach((tok, k) => {
      if (tok.role !== 'tag') return
      toks[k].acc = fillEnd + (T.accent.after + n++ * T.accent.stagger) / tune.speed
      total = Math.max(total, toks[k].acc! + accDur)
    })
  }
  return { toks, fillEnd, accDur, total, reveal, charStart }
}
