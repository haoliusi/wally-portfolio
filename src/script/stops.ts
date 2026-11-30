import type { Stop } from './types'

/** Placeholder tour. Order here = tour order. */
export const stops: Stop[] = [
  { id: 'intro', n: 1, name: 'Hello', section: 'hero', mode: 'lead' },
  { id: 'about', n: 2, name: 'About', section: 'about', mode: 'guide' },
  { id: 'work', n: 3, name: 'Work', section: 'work', mode: 'guide' },
  { id: 'contact', n: 4, name: 'Say hi', section: 'contact', mode: 'guide' },

  // Mini-tour stops (from chat). Not part of the main tour.
  { id: 'ai-1', n: 1, name: 'AI project · 1', section: 'work-1', mode: 'guide', inTour: false },
  { id: 'ai-2', n: 2, name: 'AI project · 2', section: 'work-3', mode: 'guide', inTour: false },
]

/** Shown in the outline: "Tour · 4 stops · ~4 min". */
export const tour = { minutes: 4 }
