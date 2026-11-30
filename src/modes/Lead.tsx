import { useEffect } from 'react'
import { useTour, WALLY_UI } from '../choreo/Tour'
import { tourStops } from '../choreo/model'
import { Line } from '../line/Line'
import { fill, tour, ui } from '../script'
import { Wally } from '../wally/Wally'
import { Options } from './Options'
import { useActiveLine } from './useActiveLine'

/** Lead: Wally takes the stage, centred, with a faint Wally-coloured wash over the page. */
export function Lead() {
  const { state, dispatch } = useTour()
  const on = state.mode === 'lead'
  return (
    <>
      <div className="lead-tint" data-on={on ? '' : undefined} aria-hidden="true" />
      {on && <LeadStage hold={() => dispatch({ type: 'demote' })} />}
    </>
  )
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
      {beat.outline && (
        <p className="lead-outline" data-shown={done ? '' : undefined}>
          {fill(ui.outline, { stops: tourStops.length, min: tour.minutes })}
        </p>
      )}
      <Options key={`o${line.key}`} options={line.aside ? [] : beat.options} ready={done} className="lead-options" />
    </div>
  )
}
