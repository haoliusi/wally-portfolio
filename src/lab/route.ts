import { useCallback, useEffect, useState } from 'react'
import type { AnimId } from '../engine/timing'

export const DESIGN_IDS = ['d1', 'd2', 'd4', 'd5'] as const
export type DesignId = (typeof DESIGN_IDS)[number]
export const ANIM_IDS: AnimId[] = ['none', 'a1', 'a2', 'a3', 'b1', 'b2']

export interface Route {
  design: DesignId
  anim: AnimId
}

/** The combinations still in the running. Everything else lives in the Archive panel. */
export const FEATURED: Route[] = [
  { design: 'd2', anim: 'b1' },
  { design: 'd5', anim: 'a3' },
  { design: 'd5', anim: 'b1' },
]

export const featuredIndex = (r: Route) => FEATURED.findIndex((f) => f.design === r.design && f.anim === r.anim)

const DEFAULT: Route = FEATURED[0]

/** "#/lab/d2/a3" <-> { design: 'd2', anim: 'a3' }. Old "#/d2/a3" links still parse. */
export function parseHash(hash: string): Route | null {
  const [, d, a] = hash.replace(/^#/, '').replace(/^\/lab/, '').split('/')
  if (DESIGN_IDS.includes(d as DesignId) && ANIM_IDS.includes(a as AnimId)) {
    return { design: d as DesignId, anim: a as AnimId }
  }
  return null
}

export const toHash = (r: Route) => `#/lab/${r.design}/${r.anim}`

export function useRoute() {
  const [route, setRoute] = useState<Route>(() => parseHash(location.hash) ?? DEFAULT)

  useEffect(() => {
    if (!parseHash(location.hash)) history.replaceState(null, '', toHash(route))
    const onHash = () => {
      const r = parseHash(location.hash)
      if (r) setRoute(r)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = useCallback((next: Partial<Route>) => {
    setRoute((cur) => {
      const r = { ...cur, ...next }
      if (toHash(r) !== location.hash) location.hash = toHash(r)
      return r
    })
  }, [])

  return [route, go] as const
}
