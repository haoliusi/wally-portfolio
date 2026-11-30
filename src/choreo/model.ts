import { beats, stops, type Beat, type Mode, type Stop } from '../script'

/** Lookups over the script. Pure helpers, no React. */

export const stopById = new Map(stops.map((s) => [s.id, s]))
export const beatById = new Map(beats.map((b) => [b.id, b]))
export const tourStops = stops.filter((s) => s.inTour !== false).map((s) => s.id)

export const getStop = (id: string): Stop => stopById.get(id) ?? stops[0]
export const getBeat = (id: string): Beat => beatById.get(id) ?? beats[0]

export const beatsOf = (stop: string) => beats.filter((b) => b.stop === stop)

export const modeOf = (b: Beat): Exclude<Mode, 'idle'> => b.mode ?? getStop(b.stop).mode

/** First line of a stop. `entry` skips the welcome (outline) beat and, for Resume, Co-Lead captions. */
export function firstBeat(stop: string, opts: { skipOutline?: boolean; skipColead?: boolean } = {}): Beat | undefined {
  const main = beatsOf(stop).filter((b) => !b.branch)
  return (
    main.find((b) => !(opts.skipOutline && b.outline) && !(opts.skipColead && modeOf(b) === 'colead')) ?? main[0]
  )
}

/** The next non-branch line after `b` within its stop (file order). */
export function nextInStop(b: Beat): Beat | undefined {
  const list = beatsOf(b.stop)
  return list.slice(list.indexOf(b) + 1).find((x) => !x.branch)
}

/** The previous non-branch line before `b` within its stop. */
export function prevInStop(b: Beat): Beat | undefined {
  const list = beatsOf(b.stop)
  return list
    .slice(0, list.indexOf(b))
    .reverse()
    .find((x) => !x.branch)
}

/** Which block Wally talks about for this beat. */
export const sectionOf = (b: Beat) => b.focus ?? getStop(b.stop).section

/**
 * Co-Lead captions live in the gaps between page blocks. A gap is named after
 * the block below it; "end" is after the last block.
 */
export function gapOf(b: Beat, gaps: readonly string[]): string {
  if (b.place === 'end') return 'end'
  const s = getStop(b.stop).section
  return gaps.includes(s) ? s : 'end'
}

export const plain = (text: string) => text.replace(/\*/g, '')

export const sectionEl = (id: string) => document.querySelector<HTMLElement>(`[data-section="${id}"]`)
export const gapEl = (id: string) => document.querySelector<HTMLElement>(`[data-gap="${id}"]`)

/** The stop (of `route`) whose block is closest to the middle of the viewport. */
export function nearestStop(route: string[]): string | undefined {
  const mid = window.innerHeight / 2
  let best: string | undefined
  let bestD = Infinity
  for (const id of route) {
    const el = sectionEl(getStop(id).section)
    if (!el) continue
    const r = el.getBoundingClientRect()
    const d = r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid))
    if (d < bestD) {
      bestD = d
      best = id
    }
  }
  return best
}
