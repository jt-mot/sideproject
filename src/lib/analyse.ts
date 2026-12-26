import { useSyncExternalStore } from 'react';
import { analysisPrompt } from './brief';
import { getPlan, onReplace, saveAnalysis, type Turn } from './store';

/** Runs the AI analysis. Lives outside the pages so an answer keeps arriving if you switch tabs. */
interface State {
  available: boolean | null;
  busy: boolean;
  /** Everything said so far; the first turn is the hidden prompt. */
  turns: Turn[];
  partial: string;
  error: string;
}
let state: State = { available: window.claude ? null : false, busy: false, turns: [], partial: '', error: '' };
let stopper: AbortController | null = null;
let lastNote = '';
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useAnalysis = () => useSyncExternalStore(subscribe, () => state);

const ready = window.claude?.use('sample').catch(() => null);
void ready?.then((s) => set({ available: s !== null }));

const MESSAGES: Record<string, string> = {
  not_granted: 'Claude wasn’t given permission, so nothing was sent. Reload the page if you’d like to try again.',
  sampling_disabled: 'Claude isn’t available on this account.',
  rate_limited: 'You’ve reached a Claude usage limit for now. Try again later.',
  session_expired: 'You’ve been signed out. Sign in to Claude again, then retry.',
  refused: 'Claude couldn’t answer that. Try wording it differently.',
};

async function ask(turns: Turn[], first: boolean) {
  const sample = await ready;
  if (!sample || state.busy) return;
  const ctl = new AbortController();
  stopper = ctl;
  set({ busy: true, turns, partial: '', error: '' });
  const current = () => stopper === ctl;
  try {
    const { text, truncated } = await sample(turns, {
      signal: ctl.signal, cache: false, onText: ({ text: t }) => { if (current()) set({ partial: t }); }, ...(first ? { modelTier: 'complex' as const } : {}),
    });
    if (!current()) return;
    set({ busy: false, partial: '', turns: [...turns, { role: 'assistant', content: text }], error: truncated ? 'The answer was cut short.' : '' });
    if (first) saveAnalysis(text);
  } catch (e) {
    if (!current()) return;
    const { code, text } = e as { code?: string; text?: string };
    set({
      busy: false, partial: '',
      turns: text ? [...turns, { role: 'assistant', content: text }] : turns,
      error: code === 'cancelled' ? 'Stopped.' : MESSAGES[code ?? ''] ?? 'Something went wrong before the answer finished. Try again.',
    });
  }
}

export function analyse(note = '') {
  lastNote = note;
  return ask([{ role: 'user', content: analysisPrompt(getPlan(), note) }], true);
}

/** Follow-ups always carry the latest figures, so they also work on an analysis saved earlier. */
export function followUp(question: string) {
  const saved = getPlan().analysis.text;
  const talk: Turn[] = state.turns.length > 1 ? state.turns.slice(1) : [{ role: 'assistant', content: saved }];
  return ask([{ role: 'user', content: analysisPrompt(getPlan(), lastNote) }, ...talk, { role: 'user', content: `${question.trim().slice(0, 1500)}\n\n(Answer in under 250 words, following the same rules.)` }], false);
}
onReplace(() => {
  stopper?.abort();
  stopper = null;
  lastNote = '';
  set({ busy: false, turns: [], partial: '', error: '' });
});
export const stop = () => stopper?.abort();
