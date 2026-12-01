import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { useTour, WALLY_UI } from '../choreo/Tour'
import { nextInStop, prevInStop, sectionEl, sectionOf } from '../choreo/model'
import { Line } from '../line/Line'
import { Wally } from '../wally/Wally'
import { useGlide } from '../wally/glide'
import { Options } from './Options'
import { useActiveLine } from './useActiveLine'
import { useRect } from './useRect'
import { useMedia } from './useMedia'

const strip = (s?: string) => s?.replace(/\*/g, '').replace(/\n/g, ' ')

/**
 * Guide: Wally stands beside the block he is talking about (not pinned to a
 * screen corner) and reads like a teleprompter: previous line grey, current
 * line ink, next line grey. The block gets a soft spotlight.
 * On phones it becomes a bottom drawer.
 */
export function Guide() {
  const { state } = useTour()
  return state.mode === 'guide' ? <GuideRail /> : null
}

function GuideRail() {
  const line = useActiveLine('pointing')
  const { beat } = line
  const mobile = useMedia('(max-width: 767px)')
  const target = sectionOf(beat)
  const rect = useRect(() => sectionEl(target), [target])

  const box = useRef<HTMLDivElement>(null)
  const me = useRef<HTMLDivElement>(null)
  useGlide(me)
  const [h, setH] = useState(120)
  useLayoutEffect(() => {
    if (box.current) setH(box.current.offsetHeight)
  })

  const prev = line.aside ? undefined : prevInStop(beat)
  const next = line.aside ? beat : nextInStop(beat)

  // Stay level with the block: prefer the middle of the screen, never leave the block's edges.
  const vh = typeof window === 'undefined' ? 900 : window.innerHeight
  let top = vh / 2 - h / 2
  if (rect) top = Math.min(Math.max(top, rect.top + 24), rect.bottom - h - 24)
  // the visitor scrolled away: Wally stays on screen instead of leaving with the block
  top = Math.min(Math.max(top, 16), vh - h - 16)
  const style = { '--top': `${Math.round(top)}px` } as CSSProperties

  return (
    <>
      {rect && !mobile && (
        <div
          className="spotlight"
          aria-hidden="true"
          style={{ top: rect.top - 16, left: rect.left - 16, width: rect.width + 32, height: rect.height + 32 }}
        />
      )}
      <div className="guide" ref={box} style={style} {...{ [WALLY_UI]: '' }}>
        <div className="guide-text">
          <p className="tp tp-prev" aria-hidden="true">
            {strip(prev?.text)}
          </p>
          <Line key={line.key} className="tp tp-now" text={line.text} rush={line.rush || line.done} onDone={line.onDone} />
          <p className="tp tp-next" aria-hidden="true">
            {strip(next?.text)}
          </p>
          <Options key={`o${line.key}`} options={line.aside ? [] : beat.options} ready={line.done} className="guide-options" />
        </div>
        <div className="guide-wally" ref={me}>
          <Wally size="inline" state={line.pose} look={line.look} />
        </div>
      </div>
    </>
  )
}
