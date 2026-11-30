/** Page blocks in order. A Co-Lead gap sits before every block but the first, plus one at the end. */
export const SECTIONS = ['hero', 'about', 'work', 'contact'] as const
export const GAPS: readonly string[] = [...SECTIONS.slice(1), 'end']
