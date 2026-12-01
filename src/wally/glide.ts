import { useLayoutEffect, type RefObject } from 'react'

/**
 * One Wally on screen, always moving: Lead, Co-Lead and Guide each draw their
 * own avatar, but whenever a new one takes over it flies in from where the
 * last one was standing, so it reads as the same character moving.
 *
 * The active avatar records where it is every frame; a newly active one
 * animates from that spot to its own.
 */
let last: { x: number; y: number; t: number } | null = null

export function useGlide(ref: RefObject<HTMLElement | null>, active = true, ms = 800) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !active) return
    const r = el.getBoundingClientRect()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (last && !reduced && performance.now() - last.t < 300) {
      const dx = last.x - r.left
      const dy = last.y - r.top
      if (Math.hypot(dx, dy) > 4) {
        el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
          duration: ms,
          easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
        })
      }
    }
    let raf = 0
    const track = () => {
      const q = el.getBoundingClientRect()
      last = { x: q.left, y: q.top, t: performance.now() }
      raf = requestAnimationFrame(track)
    }
    raf = requestAnimationFrame(track)
    return () => cancelAnimationFrame(raf)
  }, [ref, active, ms])
}
