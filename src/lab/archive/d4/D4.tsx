import { Speech } from '../../../engine/Speech'
import { buildScript } from '../../../engine/script'
import type { DesignDef, DesignProps } from '../../designs/types'
import wally from '../../../assets/wally-56.svg'
import './d4.css'

const tokens = buildScript([
  { block: 'speech', text: "*This is Hao.* Trust me, you'll want the card." },
  { block: 'card', text: 'Designs *AI* and *growth* experiences, from first impression to daily use.' },
])

const OPTIONS = [
  { label: 'See the work ↓', primary: true },
  { label: 'About' },
  { label: 'Say hi' },
]

function D4({ onAction }: DesignProps) {
  return (
    <div className="stage d4">
      <div className="frame d4-frame">
        <div className="d4-says">
          <img className="d4-wally" src={wally} width={56} height={56} alt="Wally, the curator" />
          <Speech block="speech" className="d4-speech" />
        </div>

        <article className="d4-card" aria-label="Hao Liu, Product Designer">
          <header className="d4-identity">
            <div className="d4-photo" aria-hidden="true">
              HL
            </div>
            <div>
              <h1 className="d4-name">Hao Liu</h1>
              <p className="d4-role">Product Designer</p>
            </div>
          </header>
          <Speech block="card" className="d4-sentence" />
          <hr className="d4-divider" />
          <p className="d4-previously">Previously · Superhuman · BenQ · Diaita</p>
          <nav className="d4-options" aria-label="Where to next">
            {OPTIONS.map((o) => (
              <button
                key={o.label}
                type="button"
                className={o.primary ? 'd4-option d4-option--primary' : 'd4-option'}
                onClick={() => onAction(o.label.replace(' ↓', ''))}
              >
                {o.label}
              </button>
            ))}
          </nav>
        </article>
      </div>
    </div>
  )
}

export const d4: DesignDef = { id: 'd4', label: 'D4', name: 'Card stage', tokens, Component: D4 }
