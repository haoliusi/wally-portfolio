import { ui, type Mode, type Option } from '../script'
import { beatById, beatsOf, firstBeat, getBeat, modeOf, nextInStop, prevInStop, tourStops } from './model'

/**
 * Tour state machine.
 *
 *   status  where the visitor is in the tour (not started / on tour / paused / finished)
 *   mode    how Wally presents right now: lead > guide > idle (co-lead sits beside guide)
 *
 * Scroll, click, Esc: lead → guide. Idle (and the chat) only after Skip tour, or when the tour ends.
 */
export type Status = 'intro' | 'touring' | 'paused' | 'browsing' | 'done'

export interface State {
  status: Status
  mode: Mode
  /** Stops of the current tour: the full tour, or a mini tour from chat. */
  route: string[]
  stop: string
  beat: string
  /** A one-off line said before the beat (Resume). */
  aside: string | null
  /** Has the current line finished animating? */
  lineDone: boolean
  /** Enter pressed mid-line: show it complete. */
  rush: boolean
  /** Bumps whenever a line (re)starts, so it replays even if the beat id is the same. */
  take: number
  chat: boolean
  /** The "pick up the tour?" offer is made once per visit. */
  offered: boolean
}

export type Event =
  | { type: 'option'; option: Option }
  | { type: 'next' }
  /** The visitor scrolled back up: Wally goes back to the line before. */
  | { type: 'prev' }
  | { type: 'demote' }
  | { type: 'skip' }
  | { type: 'resume'; at: string | undefined }
  | { type: 'restart' }
  | { type: 'jumpTo'; stop: string }
  | { type: 'miniTour'; stops: string[] }
  | { type: 'lineDone' }
  | { type: 'rush' }
  | { type: 'clearAside' }
  | { type: 'chat'; open: boolean }
  | { type: 'offered' }
  // dev panel
  | { type: 'forceMode'; mode: Mode }
  | { type: 'forceBeat'; beat: string }
  | { type: 'replay' }
  | { type: 'reset' }

const first = tourStops[0]
const firstId = firstBeat(first)!.id

export const initial: State = {
  status: 'touring',
  mode: modeOf(getBeat(firstId)),
  route: tourStops,
  stop: first,
  beat: firstId,
  aside: null,
  lineDone: false,
  rush: false,
  take: 0,
  chat: false,
  offered: false,
}

/** Start playing a beat. */
function play(s: State, beatId: string, patch: Partial<State> = {}): State {
  const b = getBeat(beatId)
  return {
    ...s,
    status: 'touring',
    stop: b.stop,
    beat: b.id,
    mode: modeOf(b),
    aside: null,
    lineDone: false,
    rush: false,
    take: s.take + 1,
    chat: false,
    ...patch,
  }
}

function toIdle(s: State): State {
  const status: Status =
    s.status === 'touring' ? 'paused' : s.status === 'intro' ? 'browsing' : s.status
  return { ...s, mode: 'idle', status, aside: null }
}

function startRoute(s: State, route: string[]): State {
  const b = firstBeat(route[0], { skipOutline: true })
  return b ? play(s, b.id, { route }) : s
}

function next(s: State): State {
  const cur = getBeat(s.beat)
  const n = nextInStop(cur)
  if (n) return play(s, n.id)
  const i = s.route.indexOf(cur.stop)
  const stop = i >= 0 ? s.route[i + 1] : undefined
  const b = stop && firstBeat(stop, { skipOutline: true })
  if (b) return play(s, b.id)
  return { ...s, status: 'done', mode: 'idle', aside: null }
}

function prev(s: State): State {
  const cur = getBeat(s.beat)
  const p = prevInStop(cur)
  if (p) return play(s, p.id)
  const i = s.route.indexOf(cur.stop)
  const stop = i > 0 ? s.route[i - 1] : undefined
  const last = stop && beatsOf(stop).filter((b) => !b.branch).pop()
  return last ? play(s, last.id) : s
}

export function reducer(s: State, e: Event): State {
  switch (e.type) {
    case 'option': {
      const o = e.option
      switch (o.do) {
        case 'next':
          return next(s)
        case 'deeper':
          return beatById.has(o.to) ? play(s, o.to) : s
        case 'skip':
          return reducer(s, { type: 'skip' })
        case 'jumpTo':
          return reducer(s, { type: 'jumpTo', stop: o.stop })
        case 'startTour':
          // from the welcome line: just carry on; from anywhere else: from the top
          return s.status === 'intro' ? next({ ...s, route: tourStops }) : startRoute(s, tourStops)
        case 'browse':
          return { ...s, mode: 'idle', status: 'browsing', aside: null }
      }
      return s
    }
    case 'next':
      return next(s)
    case 'prev':
      return prev(s)
    case 'demote':
      if (s.mode === 'lead') return { ...s, mode: 'guide' }
      return s
    case 'skip':
      return toIdle(s)
    case 'resume': {
      // Pick up from the stop the visitor is looking at, not the one they left.
      const at = e.at && s.route.includes(e.at) ? e.at : s.stop
      if (s.status === 'paused' && at === s.stop) {
        return play(s, s.beat, { mode: 'guide' })
      }
      const b = firstBeat(at, { skipOutline: true, skipColead: true })
      if (!b) return s
      const left = s.route.indexOf(s.stop)
      const found = s.status === 'paused' && s.route.indexOf(at) > left
      return play(s, b.id, { mode: 'guide', aside: found ? ui.resumeFoundIt : ui.resumeHere })
    }
    case 'restart':
      return startRoute(s, tourStops)
    case 'jumpTo': {
      const route = s.route.includes(e.stop) ? s.route : tourStops.includes(e.stop) ? tourStops : [e.stop]
      const b = firstBeat(e.stop, { skipOutline: true })
      return b ? play(s, b.id, { route }) : s
    }
    case 'miniTour':
      return e.stops.length ? startRoute(s, e.stops) : s
    case 'lineDone':
      return { ...s, lineDone: true }
    case 'rush':
      return { ...s, rush: true }
    case 'clearAside':
      return s.aside ? { ...s, aside: null, lineDone: false, rush: false, take: s.take + 1 } : s
    case 'chat':
      // The chat lives in Idle, which only exists once the tour is skipped or over.
      if (e.open && s.mode !== 'idle') return s
      return { ...s, chat: e.open }
    case 'offered':
      return { ...s, offered: true }
    case 'forceMode':
      if (e.mode === 'idle') return toIdle(s)
      return { ...play(s, s.beat), mode: e.mode }
    case 'forceBeat': {
      const b = getBeat(e.beat)
      const route = s.route.includes(b.stop) ? s.route : tourStops.includes(b.stop) ? tourStops : [b.stop]
      return play(s, b.id, { route })
    }
    case 'replay':
      return { ...s, lineDone: false, rush: false, take: s.take + 1 }
    case 'reset':
      return { ...initial, take: s.take + 1 }
  }
}
