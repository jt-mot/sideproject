import { useEffect, useMemo, useState } from 'react';
import { blankPlan } from './lib/plan';
import { runRetirement } from './lib/retire';
import { edit, replacePlan, undoEdit, useStore } from './lib/store';
import { summarise } from './lib/summary';
import Analysis from './pages/Analysis';
import Budget from './pages/Budget';
import Data from './pages/Data';
import Debts from './pages/Debts';
import Income from './pages/Income';
import Investments from './pages/Investments';
import Mortgage from './pages/Mortgage';
import Overview from './pages/Overview';
import Retirement from './pages/Retirement';
import Savings from './pages/Savings';
import Worth from './pages/Worth';

const TABS = {
  overview: 'Overview', analysis: 'AI analysis', income: 'Income', budget: 'Budget', savings: 'Savings', debts: 'Debts', mortgage: 'Mortgage',
  investments: 'Investments', retirement: 'Retirement', worth: 'Net worth', data: 'Your data',
};
type Tab = keyof typeof TABS;
const PAGES = { overview: Overview, analysis: Analysis, income: Income, budget: Budget, savings: Savings, debts: Debts, mortgage: Mortgage, investments: Investments, retirement: Retirement, worth: Worth };
const STATUS = { loading: 'Loading your figures…', device: 'Saved on this device', saving: 'Saving…', synced: 'Saved' };
const current = (): Tab => {
  const h = location.hash.slice(1);
  return h in TABS ? (h as Tab) : 'overview';
};

export default function App() {
  const { plan, status, canUndo } = useStore();
  const [tab, setTab] = useState<Tab>(current);
  useEffect(() => {
    const go = () => { setTab(current()); window.scrollTo(0, 0); };
    addEventListener('hashchange', go);
    return () => removeEventListener('hashchange', go);
  }, []);
  useEffect(() => {
    document.querySelector('nav [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [tab]);
  const sum = useMemo(() => summarise(plan), [plan]);
  const run = useMemo(() => runRetirement(plan), [plan]);
  const Page = tab === 'data' ? null : PAGES[tab];

  return (
    <>
      <header className="top"><div className="wrap">
        <div className="bar">
          <strong>My money plan</strong>
          <span role="status">{STATUS[status]}</span>
          <button type="button" disabled={!canUndo} onClick={undoEdit}>Undo</button>
        </div>
        <nav aria-label="Pages">
          {Object.entries(TABS).map(([k, v]) => <a key={k} href={`#${k}`} aria-current={k === tab ? 'page' : undefined}>{v}</a>)}
        </nav>
      </div></header>
      {plan.sample && (
        <div className="sample"><div className="wrap">
          <p><strong>These are example figures.</strong> Look around, then put in your own.</p>
          <button type="button" disabled={status === 'loading'} onClick={() => { replacePlan(blankPlan()); location.hash = 'income'; }}>Start with my own</button>
          <a href="#income" onClick={() => edit((d) => { d.sample = false; })}>Edit the example instead</a>
        </div></div>
      )}
      <fieldset disabled={status === 'loading'}>
        {Page ? <Page key={tab} plan={plan} sum={sum} run={run} /> : <Data status={status} />}
      </fieldset>
      <footer><div className="wrap">
        <p>These are estimates to help you plan, not financial advice. For free, impartial help, try MoneyHelper, or Pension Wise if you’re 50 or over with a pension pot.</p>
        <p>UK tax rates for 2026/27.</p>
      </div></footer>
    </>
  );
}
