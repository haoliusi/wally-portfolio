import { useState, type CSSProperties } from 'react'
import { Speech } from '../../../engine/Speech'
import { buildScript } from '../../../engine/script'
import type { DesignDef, DesignProps } from '../types'
import aura from '../../../assets/aura.svg'
import face from '../../../assets/wally-face-line.svg'
import whosHao from '../../../assets/object-whos-hao.svg'
import './d5.css'

const tokens = buildScript([
  {
    block: 'hello',
    text: "*Hi, I'm Wally.* Hao designs *AI* and *growth* experiences. I know where the good stuff is.",
  },
])

/** Objects on the table. `look` is where Wally's face drifts when one is hovered (px). */
const OBJECTS = [
  { id: 'work', label: 'See the work', look: [-20, 7] },
  { id: 'who', label: "Who's Hao?", look: [-18, 8] },
  { id: 'hi', label: 'Say hi', look: [-15, 6] },
] as const

type ObjectId = (typeof OBJECTS)[number]['id']

function D5({ onAction }: DesignProps) {
  const [looking, setLooking] = useState<ObjectId | null>(null)
  const look = OBJECTS.find((o) => o.id === looking)?.look ?? [0, 0]

  return (
    <div className="stage d5">
      <div className="frame d5-frame">
        <div className="d5-presence" aria-hidden="true">
          <img className="d5-aura" src={aura} width={1000} height={940} alt="" />
          <img
            className="d5-face"
            src={face}
            width={160}
            height={120}
            alt=""
            style={{ '--look-x': `${look[0]}px`, '--look-y': `${look[1]}px` } as CSSProperties}
          />
        </div>

        <h1 className="sr-only">Wally, Hao's portfolio curator</h1>
        <Speech block="hello" className="d5-sentence" />

        <div className="d5-objects-wrap">
          <nav className="d5-objects" aria-label="Where to next">
            {OBJECTS.map((o) => (
              <button
                key={o.id}
                type="button"
                className={`d5-object d5-object--${o.id}`}
                onClick={() => onAction(o.label)}
                onPointerEnter={() => setLooking(o.id)}
                onPointerLeave={() => setLooking(null)}
                onFocus={() => setLooking(o.id)}
                onBlur={() => setLooking(null)}
              >
                <span className="d5-wiggle">
                  {o.id === 'who' ? (
                    <img className="d5-shape" src={whosHao} width={198} height={198} alt="" />
                  ) : (
                    <span className="d5-shape" />
                  )}
                  <span className="d5-label">{o.label}</span>
                </span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </div>
  )
}

export const d5: DesignDef = { id: 'd5', label: 'D5', name: 'Aura presence', tokens, Component: D5 }
