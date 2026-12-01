/**
 * Script format. Everything Wally says or offers lives in src/script/.
 * The code never contains copy; swap these files to rewrite the tour.
 * README → "腳本格式" explains every field.
 */

/** How Wally presents a line. */
export type Mode = 'lead' | 'colead' | 'guide' | 'idle'

/** Avatar states. A replacement avatar must support all of them. */
export type WallyState = 'idle' | 'talking' | 'thinking' | 'pointing' | 'sleeping'
export type LookDir = 'left' | 'right' | 'up' | 'down'

/** A place on the page the tour stops at. */
export interface Stop {
  id: string
  /** Display number in the tour ("Stop 2 of 4"). */
  n: number
  name: string
  /** `data-section` of the page block Wally talks about. */
  section: string
  /** Mode used when a beat of this stop doesn't set one. */
  mode: Exclude<Mode, 'idle'>
  /** false = only reachable from a mini tour or Jump to… (not counted in "Tour · N stops"). Default true. */
  inTour?: boolean
}

/** What an option does when picked. */
export type Action =
  | { do: 'next' } // next line, or the next stop when this stop is done
  | { do: 'deeper'; to: string } // a branch beat (id) that digs into this line
  | { do: 'skip' } // straight to Idle, tour paused
  | { do: 'jumpTo'; stop: string } // go to a stop
  | { do: 'startTour' } // start the full tour from its first stop
  | { do: 'browse' } // "Just browse": Idle, tour not started

export type Option = { label: string; primary?: boolean } & Action

/** One line Wally says. */
export interface Beat {
  id: string
  stop: string
  /** Defaults to the stop's mode. */
  mode?: Exclude<Mode, 'idle'>
  /** Wrap words in *stars* to emphasise them: they get the accent colour once inked. */
  text: string
  /** 2–3 options: one deeper, one forward, one out. Shown after the line finishes. */
  options?: Option[]
  /** Only reachable through a "deeper" option. "Next" from here continues after it in file order. */
  branch?: boolean
  /** Lead only: wait for the visitor instead of handing over to Guide after `ui.timing.leadHoldMs`. */
  wait?: boolean
  /** Lead only: override how long Wally keeps the stage (ms) before stepping back to Guide. */
  holdMs?: number
  /** Lead only: show the tour outline under the line. (Not used right now.) */
  outline?: boolean
  /** Lead only: where Wally stands. He glides there from wherever he was. Default 'center'. */
  at?: 'center' | 'left' | 'center-left'
  /**
   * Lead only: how this beat moves on by itself.
   *   a number   go to the next line this many ms after the line finishes
   *   'scroll'   go to the next line when the visitor scrolls
   * Without it, Lead hands over to Guide after `ui.timing.leadHoldMs`.
   */
  advance?: number | 'scroll'
  /** Guide: spotlight a different block than the stop's section (a `data-section`). */
  focus?: string
  /** Co-Lead: show this caption after the last section instead of before the stop's section. */
  place?: 'before' | 'end'
  /** Pose while (and after) saying the line. Default: talking → idle; Guide points at the section. */
  pose?: WallyState
  look?: LookDir
}

/** Chat: keyword → canned answer. */
export interface ChatEntry {
  id: string
  /** Lower-case keywords. The entry whose keywords appear most in the question wins. */
  keys: string[]
  answer: string
  /** Optional mini tour button under the answer. */
  miniTour?: { label: string; stops: string[] }
  /** Optional follow-up questions shown as buttons. */
  suggest?: string[]
}
