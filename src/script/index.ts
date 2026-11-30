import { beats } from './beats'
import { chat } from './chat'
import { stops, tour } from './stops'
import { fill, ui } from './ui'

export { beats, chat, fill, stops, tour, ui }
export * from './types'

/** Catch typos in the script early: unknown stop / beat ids show up in the console. */
if (import.meta.env.DEV) {
  const stopIds = new Set(stops.map((s) => s.id))
  const beatIds = new Set<string>()
  const warn = (m: string) => console.warn(`[script] ${m}`)
  for (const b of beats) {
    if (beatIds.has(b.id)) warn(`duplicate beat id "${b.id}"`)
    beatIds.add(b.id)
    if (!stopIds.has(b.stop)) warn(`beat "${b.id}" points to unknown stop "${b.stop}"`)
  }
  for (const b of beats)
    for (const o of b.options ?? []) {
      if (o.do === 'deeper' && !beatIds.has(o.to)) warn(`beat "${b.id}": deeper → unknown beat "${o.to}"`)
      if (o.do === 'jumpTo' && !stopIds.has(o.stop)) warn(`beat "${b.id}": jumpTo → unknown stop "${o.stop}"`)
    }
  for (const s of stops) if (!beats.some((b) => b.stop === s.id)) warn(`stop "${s.id}" has no beats`)
  for (const c of chat)
    for (const id of c.miniTour?.stops ?? []) if (!stopIds.has(id)) warn(`chat "${c.id}": mini tour → unknown stop "${id}"`)
}
