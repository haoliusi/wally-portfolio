import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Tuning } from './engine/timing'
import { useTuning } from './tuning'

/** How Wally's words appear. Switchable from the dev panel. */
export type LineAnim = 'fill' | 'fade' | 'none'
export const LINE_ANIMS: { id: LineAnim; label: string }[] = [
  { id: 'fill', label: 'Fill to ink · 逐詞填色' },
  { id: 'fade', label: 'Fade in · 逐詞淡入' },
  { id: 'none', label: 'None · 直接顯示' },
]

interface Ctx {
  anim: LineAnim
  setAnim: (a: LineAnim) => void
  tune: Tuning
  setTune: (t: Tuning) => void
}

const SettingsCtx = createContext<Ctx | null>(null)
export const useSettings = () => {
  const c = useContext(SettingsCtx)
  if (!c) throw new Error('useSettings outside <Settings>')
  return c
}

const KEY = 'wally.lineAnim'

export function Settings({ children }: { children: ReactNode }) {
  const [tune, setTune] = useTuning()
  const [anim, setAnim] = useState<LineAnim>(() => {
    const v = localStorage.getItem(KEY)
    return v === 'fade' || v === 'none' ? v : 'fill'
  })
  useEffect(() => localStorage.setItem(KEY, anim), [anim])
  const value = useMemo(() => ({ anim, setAnim, tune, setTune }), [anim, tune, setTune])
  return <SettingsCtx.Provider value={value}>{children}</SettingsCtx.Provider>
}
