import { ui } from '../script'
import { Skin } from './skin'
import type { WallyProps } from './types'

/** Wally. Everything in the app renders this; the look comes from ./skin. */
export function Wally(props: WallyProps) {
  return (
    <span className="wally-frame" role="img" aria-label={ui.wallyName} data-state={props.state}>
      <Skin {...props} />
    </span>
  )
}

export type { WallyProps, WallySize } from './types'
