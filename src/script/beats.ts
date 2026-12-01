import type { Beat, Option } from './types'

// Reusable options. Every label is still script, so change them here.
// "Skip tour" is not here: it is one fixed button (bottom centre) for the whole tour, label in ui.ts.
const NEXT: Option = { label: 'Next', do: 'next', primary: true }
const more = (to: string, label = 'Tell me more'): Option => ({ label, do: 'deeper', to })

/**
 * Placeholder lines. Within a stop, beats play in file order.
 * `branch` beats are only reached through a "deeper" option.
 */
export const beats: Beat[] = [
  // ── 1 · Hello (hero) ─────────────────────────────────────────
  // Wally greets in the middle and glides left. Scrolling down, he flies to the
  // startup caption (Co-Lead); scrolling back up brings him back here.
  {
    id: 'intro-1',
    stop: 'intro',
    mode: 'lead',
    at: 'center',
    advance: 1200,
    text: 'Hey there! I’m *Wally*.',
  },
  {
    id: 'intro-2',
    stop: 'intro',
    mode: 'lead',
    at: 'left',
    advance: 1500,
    text: 'This is *Hao*! He made me.',
  },
  {
    id: 'intro-3',
    stop: 'intro',
    mode: 'lead',
    at: 'left',
    advance: 'scroll',
    text: 'He designs for *growth* and *AI*. Right now at *Superhuman*.',
  },

  // ── 2 · About ────────────────────────────────────────────────
  {
    id: 'about-0',
    stop: 'about',
    mode: 'colead',
    text: 'Back in *2020*,\nhe co-founded a *health tech startup*.',
    options: [NEXT],
  },
  {
    id: 'about-1',
    stop: 'about',
    mode: 'lead',
    text: 'Here’s the short version of *Hao*.',
    options: [NEXT],
  },
  {
    id: 'about-2',
    stop: 'about',
    text: 'Startup first, then *BenQ*, now *Superhuman*.',
    options: [more('about-2a', 'Why this path?'), NEXT],
  },
  {
    id: 'about-2a',
    stop: 'about',
    branch: true,
    text: 'Startups teach you to *ship*. Big teams teach you to *scale* it.',
    options: [NEXT],
  },

  // ── 3 · Work ─────────────────────────────────────────────────
  {
    id: 'work-0',
    stop: 'work',
    mode: 'colead',
    text: 'Enough about him. Let’s look at the *work*.',
    options: [NEXT],
  },
  {
    id: 'work-1',
    stop: 'work',
    text: 'Three projects. I point, *you* judge.',
    options: [more('work-1a'), NEXT],
  },
  {
    id: 'work-1a',
    stop: 'work',
    branch: true,
    text: 'Each one moved a *growth* number. The case studies show which.',
    options: [NEXT],
  },
  {
    id: 'work-2',
    stop: 'work',
    focus: 'work-1',
    text: 'Start here: an *AI* feature people actually kept using.',
    options: [more('work-2a', 'Why this decision?'), NEXT],
  },
  {
    id: 'work-2a',
    stop: 'work',
    branch: true,
    focus: 'work-1',
    text: 'Because a demo is easy. *Retention* is the hard part.',
    options: [NEXT],
  },

  // ── 4 · Say hi ───────────────────────────────────────────────
  {
    id: 'contact-0',
    stop: 'contact',
    mode: 'colead',
    text: 'That’s the tour. *Almost*.',
    options: [NEXT],
  },
  {
    id: 'contact-1',
    stop: 'contact',
    text: 'If anything here clicked, *Hao* would love to hear from you.',
    options: [NEXT],
  },
  {
    id: 'contact-2',
    stop: 'contact',
    mode: 'colead',
    place: 'end',
    text: 'Thanks for walking with me. I’ll be in the *corner* if you need me.',
    options: [{ label: 'Finish tour', do: 'next', primary: true }],
  },

  // ── Mini tour · AI ───────────────────────────────────────────
  {
    id: 'ai-1-1',
    stop: 'ai-1',
    text: 'First AI stop: a feature that turned a *model* into a *habit*.',
    options: [NEXT],
  },
  {
    id: 'ai-2-1',
    stop: 'ai-2',
    text: 'Second: making an *agent* feel trustworthy, not magical.',
    options: [{ label: 'Done', do: 'next', primary: true }],
  },
]
