import type { ComponentType } from 'react'
import type { Token } from '../../engine/script'
import type { DesignId } from '../route'

export interface DesignProps {
  /** Every CTA is a placeholder this round: report what was clicked. */
  onAction: (label: string) => void
}

export interface DesignDef {
  id: DesignId
  /** Short label for the toolbar, e.g. "D1". */
  label: string
  name: string
  tokens: Token[]
  Component: ComponentType<DesignProps>
}
