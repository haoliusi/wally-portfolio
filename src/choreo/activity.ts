import { useEffect, useState } from 'react'

/**
 * Tracks what the visitor is doing, without React re-renders on every scroll.
 *   lastScroll  the visitor scrolled (wheel, touch, keys) — programmatic scrolls don't count
 *   lastAny     any activity at all (for Idle Wally falling asleep)
 */
export const activity = { lastScroll: 0, lastAny: performance.now() }

const SCROLL_KEYS = new Set(['PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', 'Home', 'End', ' '])

/** 1 = towards the bottom of the page, -1 = back up, 0 = can't tell. */
export type Dir = 1 | -1 | 0
type Fn = (dir: Dir) => void
const scrollers = new Set<Fn>()
const UP_KEYS = new Set(['PageUp', 'ArrowUp', 'Home'])
const sign = (n: number): Dir => (n > 0 ? 1 : n < 0 ? -1 : 0)
/** Called on every visitor-initiated scroll gesture, with its direction. */
export const onUserScroll = (fn: Fn) => {
  scrollers.add(fn)
  return () => void scrollers.delete(fn)
}

let installed = false
export function installActivity() {
  if (installed) return
  installed = true
  const user = (dir: Dir) => {
    activity.lastScroll = activity.lastAny = performance.now()
    scrollers.forEach((f) => f(dir))
  }
  let touchY = 0
  let lastY = window.scrollY
  const any = () => {
    activity.lastAny = performance.now()
  }
  window.addEventListener('wheel', (e) => user(sign(e.deltaY)), { passive: true })
  window.addEventListener('touchstart', (e) => void (touchY = e.touches[0]?.clientY ?? 0), { passive: true })
  window.addEventListener(
    'touchmove',
    (e) => {
      const y = e.touches[0]?.clientY ?? touchY
      user(sign(touchY - y)) // finger moving up = page scrolling down
      touchY = y
    },
    { passive: true },
  )
  window.addEventListener('keydown', (e) => {
    any()
    const t = e.target as Element | null
    if (t?.closest('input, textarea, select, button, [contenteditable]')) return
    if (SCROLL_KEYS.has(e.key)) user(UP_KEYS.has(e.key) || (e.key === ' ' && e.shiftKey) ? -1 : 1)
  })
  // the scroll itself keeps arriving after the wheel / keypress (momentum, smooth keys)
  window.addEventListener(
    'scroll',
    () => {
      const dir = sign(window.scrollY - lastY)
      lastY = window.scrollY
      if (performance.now() - activity.lastScroll < 250) user(dir)
    },
    { passive: true },
  )
  window.addEventListener('pointermove', any, { passive: true })
  window.addEventListener('pointerdown', any, { passive: true })
}

/** Resolves true once the visitor hasn't scrolled for `ms`. Re-arms if they start again. */
export function useQuiet(ms: number, armed: boolean) {
  const [quiet, setQuiet] = useState(() => !armed || performance.now() - activity.lastScroll >= ms)
  useEffect(() => {
    if (!armed) {
      setQuiet(true)
      return
    }
    let id = 0
    const check = () => {
      const wait = ms - (performance.now() - activity.lastScroll)
      if (wait <= 0) setQuiet(true)
      else id = window.setTimeout(check, wait + 20)
    }
    check()
    return () => window.clearTimeout(id)
  }, [ms, armed])
  return quiet
}

/** True after `ms` of no activity at all. */
export function useInactive(ms: number, active: boolean) {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    if (!active) {
      setIdle(false)
      return
    }
    const id = window.setInterval(() => setIdle(performance.now() - activity.lastAny > ms), 1000)
    return () => window.clearInterval(id)
  }, [ms, active])
  return idle
}
