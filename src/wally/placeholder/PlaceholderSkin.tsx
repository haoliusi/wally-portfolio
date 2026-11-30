import type { WallyProps } from '../types'
import lead from './wally-lead.png'
import inline from './wally-inline.png'
import './placeholder.css'

/**
 * Placeholder from Figma (purple shape). States are CSS only:
 * idle floats, talking bobs, thinking tilts with dots, pointing leans toward `look`,
 * sleeping dims and breathes slowly.
 */
export function PlaceholderSkin({ state, look = 'left', size, className }: WallyProps) {
  const src = size === 'lead' ? lead : inline
  const [w, h] = size === 'lead' ? [118, 122] : [118, 88]
  return (
    <span
      className={['ph-wally', className].filter(Boolean).join(' ')}
      data-size={size}
      data-state={state}
      data-look={look}
      aria-hidden="true"
    >
      <span className="ph-body">
        <img src={src} width={w} height={h} alt="" draggable={false} />
      </span>
      {state === 'thinking' && (
        <span className="ph-dots">
          <i />
          <i />
          <i />
        </span>
      )}
      {state === 'sleeping' && <span className="ph-z">z</span>}
    </span>
  )
}
