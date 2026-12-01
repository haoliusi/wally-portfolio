import { useCallback, useEffect, useRef } from 'react'
import { useTour, WALLY_UI } from '../choreo/Tour'
import { Line } from '../line/Line'
import { ui } from '../script'
import { Wally } from '../wally/Wally'
import { useGlide } from '../wally/glide'
import { Options } from './Options'
import { useActiveLine } from './useActiveLine'

/** Lead: Wally takes the stage. A beat's `at` says where he stands; he glides between spots. */
export function Lead() {
  const { state, dispatch } = useTour()
  const on = state.mode === 'lead'
  const hold = useCallback(() => dispatch({ type: 'demote' }), [dispatch])
  return on ? <LeadStage hold={hold} /> : null
}

function LeadStage({ hold }: { hold: () => void }) {
  const line = useActiveLine()
  const me = useRef<HTMLDivElement>(null)
  useGlide(me)
  const { beat, done } = line

  // Beats with `advance` move on by themselves (see Tour). Otherwise Lead is a
  // threshold moment, not a lecture: hand back to Guide after a few seconds.
  useEffect(() => {
    if (!done || beat.wait || beat.advance !== undefined) return
    const id = window.setTimeout(hold, beat.holdMs ?? ui.timing.leadHoldMs)
    return () => window.clearTimeout(id)
  }, [done, beat, hold])

  return (
    <div className="lead" data-at={beat.at ?? 'center'} {...{ [WALLY_UI]: '' }}>
      <div className="lead-unit">
        <div className="lead-wally" ref={me}>
          <Wally size="lead" state={line.pose} />
        </div>
        <Line key={line.key} className="lead-line" text={line.text} rush={line.rush || line.done} onDone={line.onDone} />
        {!!beat.options?.length && (
          <Options key={`o${line.key}`} options={line.aside ? [] : beat.options} ready={done} className="lead-options" />
        )}
      </div>
    </div>
  )
}
