import { useCallback, useEffect, useRef, useState } from 'react'
import { HeroAnim } from './engine/HeroAnim'
import { useReducedMotion } from './engine/useReducedMotion'
import { ANIM_IDS, DESIGN_IDS, useRoute } from './route'
import { useTuning } from './tuning'
import { DESIGNS } from './designs'
import { Toolbar } from './ui/Toolbar'

export default function App() {
  const [route, go] = useRoute()
  const [tune, setTune] = useTuning()
  const reduced = useReducedMotion()
  const [run, setRun] = useState(0)
  const [skipped, setSkipped] = useState(false)
  const [barVisible, setBarVisible] = useState(true)
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef(0)

  const replay = useCallback(() => {
    setSkipped(false)
    setRun((r) => r + 1)
  }, [])
  const skip = useCallback(() => setSkipped(true), [])

  // any change of design / animation / tuning starts a fresh run
  useEffect(replay, [route.design, route.anim, tune, replay])

  const onAction = useCallback((label: string) => {
    setToast(`「${label}」— coming soon`)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 1800)
  }, [])

  // keyboard: 1–4 design · ←/→ animation · R replay · Esc skip · H hide toolbar
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const el = e.target instanceof Element ? e.target : null
      if (el?.closest('input, textarea, select, [contenteditable]')) return
      const k = e.key.toLowerCase()
      const n = Number(e.key)
      if (n >= 1 && n <= DESIGN_IDS.length) {
        const id = DESIGN_IDS[n - 1]
        if (DESIGNS[id]) go({ design: id })
      } else if (k === 'arrowright' || k === 'arrowleft') {
        const i = ANIM_IDS.indexOf(route.anim)
        const next = ANIM_IDS[(i + (k === 'arrowright' ? 1 : -1) + ANIM_IDS.length) % ANIM_IDS.length]
        go({ anim: next })
      } else if (k === 'r') replay()
      else if (k === 'escape') skip()
      else if (k === 'h') setBarVisible((v) => !v)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, route.anim, replay, skip])

  const def = DESIGNS[route.design]

  return (
    <>
      {barVisible ? (
        <Toolbar
          route={route}
          go={go}
          tune={tune}
          setTune={setTune}
          onReplay={replay}
          onSkip={skip}
          canSkip={!skipped && route.anim !== 'none' && !reduced}
          reduced={reduced}
        />
      ) : (
        <div className="tb-hidden-hint">H 顯示工具列</div>
      )}

      <main>
        {def ? (
          <HeroAnim
            key={`${route.design}-${route.anim}-${run}`}
            tokens={def.tokens}
            anim={route.anim}
            tune={tune}
            skipped={skipped}
            onInteract={skip}
          >
            <def.Component onAction={onAction} />
          </HeroAnim>
        ) : (
          <p style={{ padding: 120, fontFamily: 'var(--font-ui)' }}>這個設計還沒實作。</p>
        )}
      </main>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </>
  )
}
