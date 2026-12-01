import { useEffect, useRef, useState } from 'react'
import { useTour, WALLY_UI } from '../choreo/Tour'
import { gapOf, getBeat, modeOf } from '../choreo/model'
import { Line } from '../line/Line'
import { GAPS } from '../page/layout'
import { beats } from '../script'
import { Wally } from '../wally/Wally'
import { useGlide } from '../wally/glide'
import { Options } from './Options'

/**
 * Co-Lead: a caption in the gap between two blocks, like a subtitle. The
 * visitor scrolls; Wally's line inks in when the gap comes into view. The
 * cards above and below peek in (Figma).
 *
 * When the tour is on this caption it is "active": it carries the beat's options.
 * Otherwise it's ambient (shown on tour and while browsing, not after Skip).
 */
export function CoLeadGap({ id }: { id: string }) {
  const { state, dispatch } = useTour()
  const cur = getBeat(state.beat)
  const active = state.mode === 'colead' && gapOf(cur, GAPS) === id
  const ambient = beats.find((b) => !b.branch && modeOf(b) === 'colead' && gapOf(b, GAPS) === id)
  // ambient captions belong to the tour being walked (a mini tour has none of the main tour's)
  const showAmbient =
    !!ambient &&
    (state.status === 'browsing' ||
      ((state.status === 'touring' || state.status === 'done') && state.route.includes(ambient.stop)))
  const beat = active ? cur : showAmbient ? ambient : undefined

  const ref = useRef<HTMLDivElement>(null)
  // the tour's Wally flies in to the caption he's saying
  const me = useRef<HTMLDivElement>(null)
  useGlide(me, active && !!beat)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.6 })
    io.observe(el)
    return () => io.disconnect()
  }, [seen])

  // the caption may have finished before it became the active beat
  const [doneFor, setDoneFor] = useState<string | null>(null)
  useEffect(() => {
    if (active && beat && doneFor === beat.id && !state.lineDone) dispatch({ type: 'lineDone' })
  }, [active, beat, doneFor, state.lineDone, dispatch])

  return (
    <div className="gap" data-gap={id} ref={ref}>
      {beat && (
        <div className="colead" data-active={active ? '' : undefined} {...{ [WALLY_UI]: '' }}>
          {/* on tour there is one Wally: a caption he isn't at keeps his spot empty */}
          <div className="colead-wally" ref={me} data-away={!active && state.status === 'touring' ? '' : undefined}>
            <Wally size="inline" state={doneFor === beat.id ? (beat.pose ?? 'idle') : seen || active ? 'talking' : 'idle'} />
          </div>
          <div className="colead-text">
            <Line
              key={beat.id}
              className="colead-line"
              text={beat.text}
              gate={false}
              ready={seen || active}
              rush={active && state.rush}
              onDone={() => setDoneFor(beat.id)}
            />
            {active && <Options options={beat.options} ready={doneFor === beat.id} className="colead-options" />}
          </div>
        </div>
      )}
    </div>
  )
}
