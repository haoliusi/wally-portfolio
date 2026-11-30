import { useState } from 'react'
import { ANIM_IDS, DESIGN_IDS, type Route } from '../route'
import type { AnimId, Tuning } from '../engine/timing'
import { DEFAULT_TUNING, TUNING_RANGES } from '../tuning'
import { DESIGNS } from '../designs'
import './toolbar.css'

export const ANIM_LABELS: Record<AnimId, { short: string; long: string }> = {
  none: { short: '無', long: '無動畫' },
  a1: { short: 'A1', long: 'Fill · 逐字填色' },
  a2: { short: 'A2', long: 'Fill · 逐詞填色' },
  a3: { short: 'A3', long: 'Fill · 漸層掃過' },
  b1: { short: 'B1', long: 'Type · 逐詞淡入' },
  b2: { short: 'B2', long: 'Type · 逐字打字' },
}

interface Props {
  route: Route
  go: (r: Partial<Route>) => void
  tune: Tuning
  setTune: (t: Tuning) => void
  onReplay: () => void
  onSkip: () => void
  canSkip: boolean
  reduced: boolean
}

export function Toolbar({ route, go, tune, setTune, onReplay, onSkip, canSkip, reduced }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <div className="tb" role="toolbar" aria-label="Hero exploration controls">
      <div className="tb-row">
        <Segmented
          label="設計"
          value={route.design}
          options={DESIGN_IDS.map((id) => ({
            value: id,
            label: DESIGNS[id]?.label ?? id.toUpperCase(),
            title: DESIGNS[id]?.name ?? '尚未實作',
            disabled: !DESIGNS[id],
          }))}
          onChange={(design) => go({ design })}
        />
        <span className="tb-sep" />
        <Segmented
          label="動畫"
          value={route.anim}
          options={ANIM_IDS.map((id) => ({ value: id, label: ANIM_LABELS[id].short, title: ANIM_LABELS[id].long }))}
          onChange={(anim) => go({ anim })}
        />
        <span className="tb-sep" />
        <button className="tb-btn" onClick={onReplay} title="重播 (R)" disabled={route.anim === 'none'}>
          ↻ 重播
        </button>
        <button className="tb-btn" onClick={onSkip} title="跳過 (Esc)" disabled={!canSkip}>
          ⏭ 跳過
        </button>
        <button
          className="tb-btn"
          aria-expanded={open}
          aria-controls="tb-tuner"
          onClick={() => setOpen((o) => !o)}
          title="調整動畫參數"
        >
          ⚙ 調整
        </button>
      </div>
      <div className="tb-caption" aria-live="polite">
        {DESIGNS[route.design]?.name ?? route.design} · {ANIM_LABELS[route.anim].long}
        {reduced && ' · 已開啟減少動態效果，直接顯示最終狀態'}
      </div>

      {open && (
        <div className="tb-tuner" id="tb-tuner">
          <Slider
            label="速度"
            value={tune.speed}
            format={(v) => `${v.toFixed(2)}×`}
            {...TUNING_RANGES.speed}
            onChange={(speed) => setTune({ ...tune, speed })}
          />
          <Slider
            label="標點停頓"
            value={tune.pause}
            format={(v) => `${v}ms`}
            {...TUNING_RANGES.pause}
            onChange={(pause) => setTune({ ...tune, pause })}
          />
          <Slider
            label="淺灰深淺"
            value={tune.light}
            format={(v) => `${v}%`}
            {...TUNING_RANGES.light}
            onChange={(light) => setTune({ ...tune, light })}
            swatch={`hsl(45 5% ${tune.light}%)`}
          />
          <button className="tb-btn tb-reset" onClick={() => setTune(DEFAULT_TUNING)}>
            重設
          </button>
        </div>
      )}
    </div>
  )
}

interface Opt<T> {
  value: T
  label: string
  title: string
  disabled?: boolean
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: Opt<T>[]
  onChange: (v: T) => void
}) {
  return (
    <div className="tb-seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          className="tb-seg-btn"
          aria-pressed={o.value === value}
          title={o.title}
          disabled={o.disabled}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
  swatch,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  format: (v: number) => string
  onChange: (v: number) => void
  swatch?: string
}) {
  return (
    <label className="tb-slider">
      <span className="tb-slider-label">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <span className="tb-slider-value">
        {swatch && <i className="tb-swatch" style={{ background: swatch }} />}
        {format(value)}
      </span>
    </label>
  )
}
