import { useState } from 'react'
import { useTour, WALLY_UI } from '../choreo/Tour'
import { beatsOf, getBeat, modeOf } from '../choreo/model'
import { TUNING_RANGES } from '../tuning'
import { stops, type Mode } from '../script'
import { LINE_ANIMS, useSettings } from '../settings'
import './dev.css'

const MODES: { id: Mode; label: string }[] = [
  { id: 'lead', label: 'Lead' },
  { id: 'colead', label: 'Co-Lead' },
  { id: 'guide', label: 'Guide' },
  { id: 'idle', label: 'Idle' },
]

/** Development only: force a mode, jump to any stop / line, tune the text animation. Toggle with ` */
export function DevPanel({ open, setOpen }: { open: boolean; setOpen: (b: boolean) => void }) {
  const { state, dispatch } = useTour()
  const { anim, setAnim, tune, setTune } = useSettings()
  const beat = getBeat(state.beat)
  const [stop, setStop] = useState(beat.stop)
  const shownStop = open ? stop : beat.stop

  if (!open) {
    return (
      <button type="button" className="dev-toggle" onClick={() => setOpen(true)} {...{ [WALLY_UI]: '' }}>
        dev
      </button>
    )
  }

  return (
    <section className="dev" aria-label="Dev panel" {...{ [WALLY_UI]: '' }}>
      <header>
        <strong>Dev</strong>
        <span className="dev-state">
          {state.status} · {state.mode} · {state.beat}
        </span>
        <button type="button" onClick={() => setOpen(false)} aria-label="Collapse dev panel">
          收起 `
        </button>
      </header>

      <fieldset>
        <legend>模式</legend>
        <div className="dev-row">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={state.mode === m.id}
              onClick={() => dispatch({ type: 'forceMode', mode: m.id })}
            >
              {m.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>站 / 台詞</legend>
        <div className="dev-row">
          <select value={shownStop} onChange={(e) => setStop(e.target.value)} aria-label="Stop">
            {stops.map((s) => (
              <option key={s.id} value={s.id}>
                {s.inTour === false ? '· ' : `${s.n}. `}
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <ol className="dev-beats">
          {beatsOf(shownStop).map((b) => (
            <li key={b.id}>
              <button
                type="button"
                aria-pressed={state.beat === b.id}
                onClick={() => dispatch({ type: 'forceBeat', beat: b.id })}
                title={b.text}
              >
                <span className="dev-tag">{b.branch ? '↳ ' : ''}{modeOf(b)}</span> {b.text.replace(/\*/g, '')}
              </button>
            </li>
          ))}
        </ol>
        <div className="dev-row">
          <button type="button" onClick={() => dispatch({ type: 'replay' })}>
            重播這句
          </button>
          <button type="button" onClick={() => dispatch({ type: 'reset' })}>
            從頭開始（重置）
          </button>
        </div>
      </fieldset>

      <fieldset>
        <legend>文字動畫</legend>
        <div className="dev-row">
          {LINE_ANIMS.map((a) => (
            <label key={a.id}>
              <input type="radio" name="dev-anim" checked={anim === a.id} onChange={() => setAnim(a.id)} /> {a.label}
            </label>
          ))}
        </div>
        <label className="dev-slider">
          速度 {tune.speed.toFixed(2)}×
          <input
            type="range"
            {...TUNING_RANGES.speed}
            value={tune.speed}
            onChange={(e) => setTune({ ...tune, speed: Number(e.target.value) })}
          />
        </label>
        <label className="dev-slider">
          標點停頓 {tune.pause}ms
          <input
            type="range"
            {...TUNING_RANGES.pause}
            value={tune.pause}
            onChange={(e) => setTune({ ...tune, pause: Number(e.target.value) })}
          />
        </label>
      </fieldset>
    </section>
  )
}
