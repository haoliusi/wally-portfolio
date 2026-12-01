import { useEffect } from 'react'
import { useTour, WALLY_UI } from '../choreo/Tour'
import { Line } from '../line/Line'
import { ui } from '../script'
import { Wally } from '../wally/Wally'
import { Options } from './Options'
import { useActiveLine } from './useActiveLine'

/** Lead: Wally takes the stage, centred, the page steps back. */
export function Lead() {
  const { state, dispatch } = useTour()
  const on = state.mode === 'lead'
  return on ? <LeadStage hold={() => dispatch({ type: 'demote' })} /> : null
}

function LeadStage({ hold }: { hold: () => void }) {
  const line = useActiveLine()
  const { beat, done } = line

  // Lead is a threshold moment, not a lecture: hand back to Guide after a few seconds.
  useEffect(() => {
    if (!done || beat.wait) return
    const id = window.setTimeout(hold, beat.holdMs ?? ui.timing.leadHoldMs)
    return () => window.clearTimeout(id)
  }, [done, beat, hold])

  return (
    <div className="lead" {...{ [WALLY_UI]: '' }}>
      <Wally size="lead" state={line.pose} />
      <Line key={line.key} className="lead-line" text={line.text} rush={line.rush || line.done} onDone={line.onDone} />
      <Options key={`o${line.key}`} options={line.aside ? [] : beat.options} ready={done} className="lead-options" />
    </div>
  )
}
