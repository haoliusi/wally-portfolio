/**
 * Copy model shared by every design.
 *
 * Each design describes what Wally says as a list of blocks. A block is a
 * string with a tiny markup:
 *   plain words      -> "connector" (grey, the glue of the sentence)
 *   *word*           -> "key"       (ink, the point of the sentence)
 *   [tagId:a phrase] -> "tag"       (a chip / clickable mark, styled by the design)
 *
 * The animation engine only reads this flat token list, so changing a design's
 * copy or layout never touches the animation code.
 */

export type Role = 'connector' | 'key' | 'tag'

export interface Token {
  /** Global reading-order index across all blocks. */
  i: number
  text: string
  role: Role
  block: string
  /** Tag id for role === 'tag'. */
  tag?: string
}

export interface BlockSpec {
  block: string
  text: string
  /** Role for unmarked words (defaults to "connector"). */
  plain?: Role
}

const TOKEN_RE = /\[(\w+):([^\]]+)\]|\*([^*]+)\*|(\S+)/g

export function buildScript(blocks: BlockSpec[]): Token[] {
  const tokens: Token[] = []
  for (const { block, text, plain = 'connector' } of blocks) {
    for (const m of text.matchAll(TOKEN_RE)) {
      if (m[1]) {
        tokens.push({ i: tokens.length, text: m[2], role: 'tag', tag: m[1], block })
      } else if (m[3]) {
        // a *multi word key* becomes several key tokens
        for (const w of m[3].split(/\s+/)) tokens.push({ i: tokens.length, text: w, role: 'key', block })
      } else {
        tokens.push({ i: tokens.length, text: m[4], role: plain, block })
      }
    }
  }
  return tokens
}

/** Split into user-perceived characters (handles emoji / surrogate pairs). */
export const chars = (s: string) => Array.from(s)
