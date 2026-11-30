import { Speech } from '../../../engine/Speech'
import { buildScript } from '../../../engine/script'
import type { DesignDef, DesignProps } from '../../designs/types'
import wally from '../../../assets/wally-72.svg'
import './d1.css'

const tokens = buildScript([
  { block: 'hello', text: "Hi, I'm Hao.", plain: 'key' },
  { block: 'sentence', text: 'I design *AI* & *growth* experiences, from first impression to daily use.' },
])

const OPTIONS = [
  { icon: '↓', label: 'See my work', primary: true },
  { icon: '→', label: 'About me' },
  { icon: '↗', label: 'Reach out' },
]

function D1({ onAction }: DesignProps) {
  return (
    <div className="stage d1">
      <div className="frame d1-frame">
        <div className="d1-copy">
          <img className="d1-wally" src={wally} width={72} height={72} alt="Wally, the curator" />
          <div className="d1-greeting">
            <Speech block="hello" as="h1" className="d1-hello" />
            <Speech block="sentence" className="d1-sentence" />
          </div>
        </div>
        <nav className="d1-options" aria-label="Where to next">
          {OPTIONS.map((o) => (
            <button
              key={o.label}
              type="button"
              className={o.primary ? 'd1-option d1-option--primary' : 'd1-option'}
              onClick={() => onAction(o.label)}
            >
              <span aria-hidden="true">{o.icon}</span>
              {o.label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}

export const d1: DesignDef = { id: 'd1', label: 'D1', name: 'Optimized draft', tokens, Component: D1 }
