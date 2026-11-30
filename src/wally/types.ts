import type { LookDir, WallyState } from '../script'

export type { LookDir, WallyState }

/** Where Wally is drawn. Each skin decides its own pixels for each size. */
export type WallySize = 'lead' | 'inline' | 'dock'

/**
 * The fixed avatar interface. A replacement avatar is a component with these
 * props — swap it in ./skin.ts and nothing else changes.
 */
export interface WallyProps {
  state: WallyState
  /** Which way Wally looks / points (used by "pointing", optional otherwise). */
  look?: LookDir
  size: WallySize
  className?: string
}
