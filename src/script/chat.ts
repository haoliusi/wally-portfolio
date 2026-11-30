import type { ChatEntry } from './types'

/** Ask Wally: keyword → answer. No LLM this round. */
export const chat: ChatEntry[] = [
  {
    id: 'who',
    keys: ['who', 'hao', 'about', 'background', 'designer', 'do'],
    answer: '*Hao* is a product designer working on *growth* and *AI*. Currently at Superhuman.',
    suggest: ['Where did he work before?', 'Show me his AI work'],
  },
  {
    id: 'path',
    keys: ['before', 'benq', 'diaita', 'startup', 'history', 'experience', 'worked'],
    answer: 'He co-founded a *health tech startup* in 2020, then joined *BenQ*, and now *Superhuman*.',
    suggest: ['Why growth?', 'How do I reach him?'],
  },
  {
    id: 'ai',
    keys: ['ai', 'llm', 'agent', 'model', 'machine', 'gpt', 'claude'],
    answer: 'He designs *AI* features people keep using after the demo. Two projects show it best.',
    miniTour: { label: 'Take the 2-stop AI tour', stops: ['ai-1', 'ai-2'] },
  },
  {
    id: 'growth',
    keys: ['growth', 'metrics', 'retention', 'activation', 'experiment'],
    answer: 'Growth, to him, is design with a *scoreboard*. Every project here moved a number.',
    suggest: ['Show me his AI work', 'Show me the work'],
  },
  {
    id: 'work',
    keys: ['work', 'project', 'projects', 'case', 'portfolio'],
    answer: 'Three projects on the home page. I can walk you through them.',
    miniTour: { label: 'Jump to the work', stops: ['work'] },
  },
  {
    id: 'contact',
    keys: ['contact', 'email', 'hire', 'reach', 'linkedin', 'resume', 'chat'],
    answer: 'Scroll to the bottom: *email*, *LinkedIn* and his *résumé* are all there.',
    miniTour: { label: 'Take me there', stops: ['contact'] },
  },
  {
    id: 'wally',
    keys: ['wally', 'you', 'yourself', 'bot'],
    answer: 'I’m *Wally*, Hao’s curator. Half tour guide, half golden retriever.',
    suggest: ['Tell me a joke', 'What does Hao do?'],
  },
  {
    id: 'joke',
    keys: ['joke', 'funny', 'laugh'],
    answer: 'Why did the designer break up with the grid? It kept *boxing* them in.',
    suggest: ['Another one', 'What does Hao do?'],
  },
  {
    id: 'joke-2',
    keys: ['another'],
    answer: 'I asked Hao for a raise. He gave me *8px* of padding.',
  },
]
