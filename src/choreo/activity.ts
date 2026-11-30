import { useEffect, useState } from 'react'

/**
 * Tracks what the visitor is doing, without React re-renders on every scroll.
 *   lastScroll  the visitor scrolled (wheel, touch, keys) — programmatic scrolls don't count
 *   lastAny     any activity at all (for Idle Wally falling asleep)
 */
export const activity = { lastScroll: 0, lastAny: performance.now() }

const SCROLL_KEYS = new Set(['PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', 'Home', 'End', ' '])

type Fn = () => void
const scrollers = new Set<Fn>()
/** Called on every visitor-initiated scroll gesture. */
export const onUserScroll = (fn: Fn) => {
  scrollers.add(fn)
  return () => void scrollers.delete(fn)
}

let installed = false
export function installActivity() {
  if (installed) return
  installed = true
  const user = () => {
    activity.lastScroll = activity.lastAny = performance.now()
    scrollers.forEach((f) => f())
  }
  const any = () => {
    activity.lastAny = performance.now()
  }
  window.addEventListener('wheel', user, { passive: true })
  window.addEventListener('touchmove', user, { passive: true })
  window.addEventListener('keydown', (e) => {
    any()
    const t = e.target as Element | null
    if (t?.closest('input, textarea, select, button, [contenteditable]')) return
    if (SCROLL_KEYS.has(e.key)) user()
  })
  // the scroll itself keeps arriving after the wheel / keypress (momentum, smooth keys)
  window.addEventListener(
    'scroll',
    () => {
      if (performance.now() - activity.lastScroll < 250) user()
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
