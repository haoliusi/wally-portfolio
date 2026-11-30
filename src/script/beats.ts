import type { Beat, Option } from './types'

// Reusable options. Every label is still script, so change them here.
const NEXT: Option = { label: 'Next', do: 'next', primary: true }
const SKIP: Option = { label: 'Skip tour', do: 'skip' }
const more = (to: string, label = 'Tell me more'): Option => ({ label, do: 'deeper', to })

/**
 * Placeholder lines. Within a stop, beats play in file order.
 * `branch` beats are only reached through a "deeper" option.
 */
export const beats: Beat[] = [
  // ── 1 · Hello (hero) ─────────────────────────────────────────
  {
    id: 'intro-1',
    stop: 'intro',
    mode: 'lead',
    text: 'Hey there! I’m *Wally*.',
    outline: true,
    wait: true,
    options: [
      { label: 'Start tour', do: 'startTour', primary: true },
      { label: 'Just browse', do: 'browse' },
    ],
  },
  {
    id: 'intro-2',
    stop: 'intro',
    mode: 'guide',
    text: 'This is *Hao*! He made me.',
    options: [more('intro-2a'), NEXT, SKIP],
  },
  {
    id: 'intro-2a',
    stop: 'intro',
    branch: true,
    mode: 'guide',
    text: 'He made me with *full of love*. And a worrying amount of Figma.',
    options: [NEXT, SKIP],
  },
  {
    id: 'intro-3',
    stop: 'intro',
    mode: 'guide',
    text: 'He designs for *growth* and *AI*. Right now at *Superhuman*.',
    options: [NEXT, SKIP],
  },

  // ── 2 · About ────────────────────────────────────────────────
  {
    id: 'about-0',
    stop: 'about',
    mode: 'colead',
    text: 'Back in *2020*,\nhe co-founded a *health tech startup*.',
    options: [NEXT, SKIP],
  },
  {
    id: 'about-1',
    stop: 'about',
    mode: 'lead',
    text: 'Here’s the short version of *Hao*.',
    options: [NEXT, SKIP],
  },
  {
    id: 'about-2',
    stop: 'about',
    text: 'Startup first, then *BenQ*, now *Superhuman*.',
    options: [more('about-2a', 'Why this path?'), NEXT, SKIP],
  },
  {
    id: 'about-2a',
    stop: 'about',
    branch: true,
    text: 'Startups teach you to *ship*. Big teams teach you to *scale* it.',
    options: [NEXT, SKIP],
  },

  // ── 3 · Work ─────────────────────────────────────────────────
  {
    id: 'work-0',
    stop: 'work',
    mode: 'colead',
    text: 'Enough about him. Let’s look at the *work*.',
    options: [NEXT, SKIP],
  },
  {
    id: 'work-1',
    stop: 'work',
    text: 'Three projects. I point, *you* judge.',
    options: [more('work-1a'), NEXT, SKIP],
  },
  {
    id: 'work-1a',
    stop: 'work',
    branch: true,
    text: 'Each one moved a *growth* number. The case studies show which.',
    options: [NEXT, SKIP],
  },
  {
    id: 'work-2',
    stop: 'work',
    focus: 'work-1',
    text: 'Start here: an *AI* feature people actually kept using.',
    options: [more('work-2a', 'Why this decision?'), NEXT, SKIP],
  },
  {
    id: 'work-2a',
    stop: 'work',
    branch: true,
    focus: 'work-1',
    text: 'Because a demo is easy. *Retention* is the hard part.',
    options: [NEXT, SKIP],
  },

  // ── 4 · Say hi ───────────────────────────────────────────────
  {
    id: 'contact-0',
    stop: 'contact',
    mode: 'colead',
    text: 'That’s the tour. *Almost*.',
    options: [NEXT, SKIP],
  },
  {
    id: 'contact-1',
    stop: 'contact',
    text: 'If anything here clicked, *Hao* would love to hear from you.',
    options: [NEXT, SKIP],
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
    options: [NEXT, SKIP],
  },
  {
    id: 'ai-2-1',
    stop: 'ai-2',
    text: 'Second: making an *agent* feel trustworthy, not magical.',
    options: [{ label: 'Done', do: 'next', primary: true }, SKIP],
  },
]
