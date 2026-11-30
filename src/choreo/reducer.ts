import { ui, type Mode, type Option } from '../script'
import { beatById, firstBeat, getBeat, modeOf, nextInStop, tourStops } from './model'

/**
 * Tour state machine.
 *
 *   status  where the visitor is in the tour (not started / on tour / paused / finished)
 *   mode    how Wally presents right now: lead > guide > idle (co-lead sits beside guide)
 *
 * Demotion ladder (scroll, click, Esc): lead → guide → idle. Skip: straight to idle.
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
  status: 'intro',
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
    case 'demote':
      if (s.mode === 'lead') return { ...s, mode: 'guide' }
      if (s.mode === 'guide' || s.mode === 'colead') return toIdle(s)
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
      // Opening the chat is the visitor taking the wheel: Wally steps back to Idle.
      return e.open ? { ...toIdle(s), chat: true } : { ...s, chat: false }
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
