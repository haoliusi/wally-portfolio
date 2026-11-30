import { useEffect, useState } from 'react'
import type { Tuning } from './engine/timing'

export const DEFAULT_TUNING: Tuning = { speed: 1, pause: 260, light: 84 }

export const TUNING_RANGES = {
  speed: { min: 0.25, max: 3, step: 0.05 },
  pause: { min: 0, max: 1000, step: 10 },
  light: { min: 60, max: 96, step: 1 },
} as const

const KEY = 'wally.tuning'

/** Tuning lives in localStorage (not the URL) so shared links stay short. */
export function useTuning() {
  const [tune, setTune] = useState<Tuning>(() => {
    try {
      return { ...DEFAULT_TUNING, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    } catch {
      return DEFAULT_TUNING
    }
  })
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(tune))
  }, [tune])
  return [tune, setTune] as const
}
