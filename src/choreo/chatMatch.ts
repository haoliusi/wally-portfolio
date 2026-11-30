import { chat, type ChatEntry } from '../script'

/**
 * Keyword matching (no LLM this round). Each entry scores one point per keyword
 * found in the question; the best score wins, ties go to the earlier entry.
 */
export function matchChat(question: string): ChatEntry | null {
  const q = ` ${question.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ')} `
  let best: ChatEntry | null = null
  let score = 0
  for (const e of chat) {
    const s = e.keys.reduce((n, k) => n + (q.includes(` ${k.toLowerCase()} `) ? 1 : 0), 0)
    if (s > score) {
      score = s
      best = e
    }
  }
  return best
}
