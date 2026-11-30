import type { Token } from '../engine/script'

export type LineToken = Token & {
  /** Punctuation right after an *emphasis*: no space before it, and it stays black. */
  glue?: boolean
}

// *emphasised words*  followed by optional punctuation  |  a plain word
const RE = /\*([^*]+)\*(\S*)|(\S+)/g

/**
 * "Back in *2020*,\nhe co-founded…" → tokens.
 *   plain words  → role "key"  (ink once filled)
 *   *emphasis*   → role "tag"  (ink, then the accent colour)
 *   \n           → a new line (block)
 */
export function parseLine(text: string): LineToken[] {
  const out: LineToken[] = []
  text.split('\n').forEach((line, li) => {
    const block = `l${li}`
    for (const m of line.matchAll(RE)) {
      if (m[1] !== undefined) {
        for (const w of m[1].trim().split(/\s+/)) out.push({ i: out.length, text: w, role: 'tag', tag: 'em', block })
        if (m[2]) out.push({ i: out.length, text: m[2], role: 'key', block, glue: true })
      } else {
        out.push({ i: out.length, text: m[3], role: 'key', block })
      }
    }
  })
  return out
}
