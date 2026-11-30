import { useCallback } from 'react'
import { useTour } from '../choreo/Tour'
import { getBeat } from '../choreo/model'
import type { WallyState } from '../script'

/** The line Wally is saying right now, and his pose while saying it. */
export function useActiveLine(rest: WallyState = 'idle') {
  const { state, dispatch } = useTour()
  const beat = getBeat(state.beat)
  const text = state.aside ?? beat.text
  const onDone = useCallback(() => dispatch({ type: 'lineDone' }), [dispatch])
  const pose: WallyState = state.lineDone ? (beat.pose ?? rest) : 'talking'
  return {
    beat,
    text,
    key: `${state.take}`,
    rush: state.rush,
    done: state.lineDone,
    aside: !!state.aside,
    onDone,
    pose,
    look: beat.look ?? 'left',
  }
}
