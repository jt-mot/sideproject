import type { ReactNode } from 'react';
import { analyse, useAnalysis } from '../lib/analyse';
import { focusYear } from '../lib/brief';

export function AnalyseButton() {
  const { available, busy } = useAnalysis();
  if (!available) return null;
  return (
    <div className="btns">
      <button type="button" className="btn" disabled={busy} onClick={() => { void analyse(); location.hash = 'analysis'; }}>
        {busy ? 'Claude is thinking…' : `Where should I focus in ${focusYear()}?`}
      </button>
    </div>
  );
}

const bold = (s: string): ReactNode[] => s.split(/\*\*(.+?)\*\*/g).map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : t));

/** Shows headings, bullets and bold from Claude's answer. Everything is inserted as text, never as markup. */
export function Answer({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let bullets: string[] = [];
  const flush = () => {
    if (bullets.length) out.push(<ul key={out.length}>{bullets.map((b, i) => <li key={i}>{bold(b)}</li>)}</ul>);
    bullets = [];
  };
  for (const raw of text.split('\n')) {
    const l = raw.trim();
    const bullet = /^(?:[-*•]|\d+[.)])\s+(.*)/.exec(l);
    if (bullet) { bullets.push(bullet[1]); continue; }
    flush();
    if (/^#{1,4}\s/.test(l)) out.push(<h2 key={out.length}>{bold(l.replace(/^#+\s*/, ''))}</h2>);
    else if (l && !/^-{3,}$/.test(l)) out.push(<p key={out.length}>{bold(l)}</p>);
  }
  flush();
  return <div className="answer">{out}</div>;
}
