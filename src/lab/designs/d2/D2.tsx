import type { ReactNode } from 'react'
import { Speech } from '../../../engine/Speech'
import { buildScript, type Token } from '../../../engine/script'
import type { ChipProps } from '../../../engine/Speech'
import type { DesignDef, DesignProps } from '../types'
import wally from '../../../assets/wally-56.svg'
import spark from '../../../assets/icon-spark.svg'
import trend from '../../../assets/icon-trend.svg'
import bolt from '../../../assets/icon-bolt.svg'
import down from '../../../assets/icon-down.svg'
import person from '../../../assets/icon-person.svg'
import heart from '../../../assets/icon-heart.svg'
import './d2.css'

const tokens = buildScript([
  {
    block: 'intro',
    text: "Hi, I'm Hao. I design [ai:AI] and [growth:growth] experiences. Recently at [superhuman:Superhuman] before that [benq:BenQ] and [diaita:Diaita]",
  },
  { block: 'invite', text: 'Start with [work:the work] — or [meet:meet me] first, or just [hi:say hi]' },
])

const ICONS: Record<string, string | undefined> = {
  ai: spark,
  growth: trend,
  superhuman: bolt,
  work: down,
  meet: person,
  hi: heart,
}

function D2({ onAction }: DesignProps) {
  const renderTag = (tok: Token, inner: ReactNode, chip: ChipProps) => (
    <button
      type="button"
      {...chip}
      className={`d2-tag d2-tag--${tok.tag}`}
      onClick={() => onAction(tok.text)}
    >
      {ICONS[tok.tag!] && <img className="chip-icon" src={ICONS[tok.tag!]} width={31} height={31} alt="" />}
      {inner}
    </button>
  )

  return (
    <div className="stage d2">
      <div className="frame d2-frame">
        <Speech
          block="intro"
          className="d2-sentence"
          renderTag={renderTag}
          lead={<img className="d2-wally" src={wally} width={56} height={56} alt="Wally, the curator" />}
        />
        <Speech block="invite" className="d2-sentence d2-sentence--invite" renderTag={renderTag} />
      </div>
    </div>
  )
}

export const d2: DesignDef = { id: 'd2', label: 'D2', name: 'Rich sentence', tokens, Component: D2 }
