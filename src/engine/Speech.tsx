import { Fragment, type CSSProperties, type ElementType, type ReactNode } from 'react'
import { useHero } from './HeroAnim'
import { chars, type Token } from './script'

const ms = (n: number | undefined) => `${Math.round(n ?? 0)}ms`

export interface ChipProps {
  style: CSSProperties
  'data-chip': ''
  'data-h'?: ''
}

interface Props {
  block: string
  as?: ElementType
  className?: string
  /** Wrap a tag token in the design's own chip / button. Spread `chip` onto it. */
  renderTag?: (tok: Token, inner: ReactNode, chip: ChipProps) => ReactNode
  /** Rendered before the first word, inside the text flow (e.g. Wally inline in D2). */
  lead?: ReactNode
}

/**
 * Renders one block of Wally's words. Words keep their space in the layout
 * from the very first frame, so nothing reflows while the text animates.
 */
export function Speech({ block, as: Tag = 'p', className, renderTag, lead }: Props) {
  const { anim, tokens, schedule, typed, caret } = useHero()
  const own = tokens.filter((t) => t.block === block)
  const splitChars = anim === 'a1' || anim === 'b2'

  return (
    <Tag className={className}>
      {lead}
      {own.map((tok, n) => {
        const tt = schedule?.toks[tok.i]
        const start = schedule?.charStart[tok.i] ?? 0
        const cs = chars(tok.text)

        const body = splitChars
          ? cs.map((c, j) => {
              const g = start + j
              const hidden = anim === 'b2' && g >= typed
              return (
                <span
                  key={j}
                  className="ch"
                  data-h={hidden ? '' : undefined}
                  style={anim === 'a1' ? ({ '--d': ms(tt?.chars[j]), '--cdur': ms(tt?.cdur) } as CSSProperties) : undefined}
                >
                  {c}
                  {caret && g === typed - 1 && <Caret />}
                </span>
              )
            })
          : tok.text

        const inner = (
          <span
            className="tok"
            data-i={tok.i}
            data-role={tok.role}
            style={{ '--d': ms(tt?.d), '--dur': ms(tt?.dur), '--w': tt?.w ? `${tt.w}px` : undefined } as CSSProperties}
          >
            {caret && typed === 0 && tok.i === 0 && <Caret />}
            <span className="tt">{body}</span>
          </span>
        )

        const node =
          tok.role === 'tag' && renderTag
            ? renderTag(tok, inner, {
                'data-chip': '',
                'data-h': anim === 'b2' && typed <= start ? '' : undefined,
                style: {
                  '--d': ms(tt?.d),
                  '--dur': ms(tt?.dur),
                  '--acc-d': ms(tt?.acc),
                  '--acc-dur': ms(schedule?.accDur),
                } as CSSProperties,
              })
            : inner

        return (
          <Fragment key={tok.i}>
            {n > 0 && ' '}
            {node}
          </Fragment>
        )
      })}
    </Tag>
  )
}

function Caret() {
  return <span className="caret" aria-hidden="true" />
}
