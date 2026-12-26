import { useState } from 'react';
import { analyse, followUp, stop, useAnalysis } from '../lib/analyse';
import { focusYear } from '../lib/brief';
import { Text } from '../ui/fields';
import { Answer } from '../ui/analyse';
import { Hero, Note } from '../ui/parts';
import type { PageProps } from './types';

const shown = (s: string) => s.replace(/\n\n\(Answer in under 250 words[^)]*\)$/, '');

export default function Analysis({ plan }: PageProps) {
  const { available, busy, turns, partial, error } = useAnalysis();
  const [note, setNote] = useState('');
  const [question, setQuestion] = useState('');
  const saved = plan.analysis;
  const live = busy || turns.length > 1;
  // The first turn is the instructions and figures, so it isn't shown.
  const talk = live ? turns.slice(1) : saved.text ? [{ role: 'assistant' as const, content: saved.text }] : [];
  const answered = talk.some((t) => t.role === 'assistant');
  const date = saved.date ? new Date(saved.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const send = () => { if (question.trim()) { void followUp(question); setQuestion(''); } };
  return (
    <>
      <Hero title={`Where to focus in ${focusYear()}`}>
        <p>Claude reads your figures and suggests what matters most. Pressing the button sends your figures to Claude, but not anyone’s name from the income page. It uses your own Claude account.</p>
        {available && (
          <form className="ask" onSubmit={(e) => { e.preventDefault(); void analyse(note); }}>
            <Text label="Anything it should know? (optional)" value={note} onChange={setNote} max={1500} />
            {busy ? <button type="button" className="btn quiet" onClick={stop}>Stop</button>
              : <button type="submit" className="btn">{answered ? 'Analyse again' : 'Analyse my plan'}</button>}
          </form>
        )}
      </Hero>
      <main className="wrap"><section className="panel">
        {available === false && <Note>The analyser only works when you open this page in Claude while signed in.</Note>}
        {available === null && <p className="intro" role="status">Checking whether Claude is available…</p>}
        {plan.sample && available && <Note>You’re still on the example figures, so the answer won’t be about you. Add your own numbers first for something useful.</Note>}
        {!live && saved.text && <p className="intro">From {date}. If your figures have changed since then, run it again.</p>}
        {talk.map((t, i) => (t.role === 'assistant' ? <Answer key={i} text={t.content} /> : <p key={i} className="asked">{shown(t.content)}</p>))}
        {busy && (partial ? <Answer text={partial} /> : <p className="intro" role="status">Claude is thinking. This can take a minute or two.</p>)}
        {error && <Note>{error}</Note>}
        {!answered && !busy && available && !error && <p className="intro">You’ll get three to five priorities in order, dates for your diary, and anything that’s missing from your figures.</p>}
        {answered && available && !busy && (
          <form className="ask" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <Text label="Ask a follow-up question" value={question} onChange={setQuestion} max={1500} />
            <button type="submit" className="btn" disabled={!question.trim()}>Ask</button>
          </form>
        )}
        {answered && <p className="intro" style={{ marginTop: 20 }}>AI can get things wrong, and this isn’t regulated financial advice. Check anything important before you act, especially moving a pension.</p>}
      </section></main>
    </>
  );
}
