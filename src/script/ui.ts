/**
 * Fixed interface copy and timing. Still script: nothing here is hard-coded in components.
 * `{x}` placeholders are filled in by the code.
 */
export const ui = {
  skip: 'Skip tour',
  /** Round button, top right: start the tour again from the top. */
  restart: 'Restart tour',
  askWally: '⌘K Ask Wally',
  askWallyMobile: 'Ask Wally',
  wallyName: 'Wally',


  status: {
    paused: 'Tour paused · Stop {n} of {total} · {name}',
    notStarted: 'Tour · {stops} stops · ~{min} min',
    done: 'Tour finished',
    touring: 'On tour · Stop {n} of {total} · {name}',
    resume: 'Resume',
    start: 'Start tour',
    startOver: 'Start over',
    jumpTo: 'Jump to…',
  },

  /** Said when Resume picks up from where the visitor scrolled to. */
  resumeFoundIt: 'You already found it. Picking up from here.',
  resumeHere: 'Picking up where you are.',

  chat: {
    title: 'Ask Wally',
    placeholder: 'Ask about Hao, his work, or me…',
    send: 'Ask',
    close: 'Close',
    you: 'You',
    /** Offered once, the first time the panel opens. Ignored = never asked again. */
    offerResume: 'Want me to pick up the tour?',
    offerStart: 'Want the quick tour? It’s about 4 minutes.',
    offerYes: 'Yes, go',
    fallback: 'Hmm, I don’t have a good answer for that yet. Try one of these:',
    suggestions: ['What does Hao do?', 'Show me his AI work', 'Tell me a joke'],
  },

  dev: {
    title: 'Dev',
  },

  timing: {
    /** Lead hands the stage back (to Guide) this long after the line finishes, unless the beat says `wait`. */
    leadHoldMs: 6000,
    /** Wally waits until the page has been still this long before starting a new line. */
    quietMs: 1200,
    /** A Resume aside stays up this long before the stop's first line. */
    asideMs: 2200,
    /** Idle Wally falls asleep after this long with no activity. */
    sleepMs: 45000,
  },
}

export const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''))
