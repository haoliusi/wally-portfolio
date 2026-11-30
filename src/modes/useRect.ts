import { useEffect, useState } from 'react'

export interface Rect {
  top: number
  left: number
  width: number
  height: number
  bottom: number
}

/** Follows an element's viewport rect every frame while `on` (scroll, resize, layout). */
export function useRect(find: () => HTMLElement | null, deps: unknown[], on = true): Rect | null {
  const [rect, setRect] = useState<Rect | null>(null)
  useEffect(() => {
    if (!on) return setRect(null)
    let raf = 0
    let last = ''
    const tick = () => {
      const el = find()
      if (el) {
        const r = el.getBoundingClientRect()
        const key = `${r.top}|${r.left}|${r.width}|${r.height}`
        if (key !== last) {
          last = key
          setRect({ top: r.top, left: r.left, width: r.width, height: r.height, bottom: r.bottom })
        }
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, ...deps])
  return rect
}
