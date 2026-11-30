import { forwardRef } from 'react'
import { useInactive } from '../choreo/activity'
import { useTour, WALLY_UI } from '../choreo/Tour'
import { ui } from '../script'
import { Wally } from '../wally/Wally'
import { useMedia } from './useMedia'

/** Idle: Wally waits in the corner. Click him or press ⌘K to ask something. */
export const IdleDock = forwardRef<HTMLButtonElement, { thinking: boolean }>(function IdleDock({ thinking }, ref) {
  const { state, dispatch } = useTour()
  const on = state.mode === 'idle'
  const asleep = useInactive(ui.timing.sleepMs, on && !state.chat)
  const mobile = useMedia('(max-width: 767px)')
  if (!on) return null
  const open = () => dispatch({ type: 'chat', open: !state.chat })
  return (
    <div className="dock" {...{ [WALLY_UI]: '' }}>
      <button
        ref={ref}
        type="button"
        className="chip dock-ask"
        onClick={open}
        aria-expanded={state.chat}
        aria-controls="ask-wally"
        aria-keyshortcuts="Meta+K Control+K"
      >
        {mobile ? ui.askWallyMobile : ui.askWally}
      </button>
      {/* same action as the chip, for the mouse; keyboard and screen readers use the chip */}
      <button type="button" className="dock-wally" onClick={open} tabIndex={-1} aria-hidden="true">
        <Wally size="dock" state={thinking ? 'thinking' : asleep ? 'sleeping' : 'idle'} />
      </button>
    </div>
  )
})
