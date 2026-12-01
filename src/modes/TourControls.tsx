import { useTour, WALLY_UI } from '../choreo/Tour'
import { ui } from '../script'

/**
 * Round button, top right: start the tour again from the very top.
 * Icon: Jiggicons "Arrow clockwise — outline" (jiggicons/outline/arrow-clockwise.svg).
 */
export function RestartButton() {
  const { dispatch } = useTour()
  const restart = () => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    dispatch({ type: 'reset' })
  }
  return (
    <button type="button" className="restart" onClick={restart} aria-label={ui.restart} title={ui.restart} {...{ [WALLY_UI]: '' }}>
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.25 12.25A8.25 8.25 0 0 1 9.87 20.23A8.25 8.25 0 0 1 4.85 8.14A8.25 8.25 0 0 1 17.83 6.42M14.58 6.42L17.23 6.42A0.6 0.6 0 0 0 17.83 5.82L17.83 3.17" />
        </g>
      </svg>
    </button>
  )
}

/** One "Skip tour" for the whole tour, bottom centre. Gone once Wally is idle. */
export function SkipTour() {
  const { state, dispatch } = useTour()
  if (state.mode === 'idle') return null
  return (
    <button type="button" className="chip skip-tour" onClick={() => dispatch({ type: 'skip' })} {...{ [WALLY_UI]: '' }}>
      {ui.skip}
    </button>
  )
}
