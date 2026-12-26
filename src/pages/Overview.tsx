import { checks } from '../lib/checks';
import { gbp, monthAhead, short } from '../lib/format';
import { runDebts } from '../lib/loans';
import { AnalyseButton } from '../ui/analyse';
import { Bars, Chart, Figs, Hero, Panel } from '../ui/parts';
import type { PageProps } from './types';

export default function Overview({ plan, sum, run }: PageProps) {
  const list = checks(plan, sum, run);
  const you = plan.people[0];
  const debts = runDebts(plan.debts, plan.debtExtra, plan.strategy);
  const m = plan.mortgage;
  const blank = sum.income + sum.owned.pensions + sum.owned.investments === 0;
  const title = sum.income === 0 ? 'Start by adding your income'
    : sum.left >= -0.5 ? `You have ${gbp(sum.left)} left over each month`
      : `You’re ${gbp(-sum.left)} short each month`;
  const rows = [
    { label: 'Money in', value: sum.income },
    { label: 'Needs', value: sum.needs },
    { label: 'Wants', value: sum.wants },
    ...(m.has ? [{ label: 'Mortgage', value: sum.mortgage }] : []),
    { label: 'Debt payments', value: sum.debtPay },
    { label: 'Saving and investing', value: sum.saving },
    { label: sum.left < -0.5 ? 'Short by' : 'Left over', value: Math.abs(sum.left), bad: sum.left < -0.5 },
  ];
  return (
    <>
      <Hero title={title}>
        <Bars rows={rows} />
        {!blank && <AnalyseButton />}
        <Figs items={[
          { label: 'Net worth', value: short(sum.worth), note: 'what you own minus what you owe' },
          { label: 'Emergency money', value: sum.cover === null ? 'Not set' : `${sum.cover.toFixed(1)} months`, note: 'of essentials covered', bad: sum.cover !== null && sum.cover < 1 },
          { label: 'Debts cleared', value: sum.owed.debts === 0 ? 'No debts' : debts.stuck ? 'Never' : monthAhead(debts.months), note: sum.owed.debts ? `${gbp(sum.owed.debts)} to go` : undefined, bad: debts.stuck },
          ...(m.has && m.balance > 0 ? [{ label: m.interestOnly ? 'Mortgage ends' : 'Mortgage-free', value: monthAhead(sum.mortgageRun!.months), note: `${gbp(m.balance)} owed` }] : []),
          { label: 'Retirement money', value: blank ? 'Not set' : run.shortAge === null ? `Lasts past ${Math.max(plan.retirement.planTo, you.age)}` : `Short at ${run.shortAge}`, note: `retiring at ${you.retireAge}`, bad: !blank && run.shortAge !== null },
        ]} />
      </Hero>
      <main className="wrap"><div className="cols even">
        <Panel title="Worth your attention">
          {list.length === 0 && <p className="intro">{blank ? 'Suggestions appear here once you’ve added your figures.' : 'Nothing stands out. Keep your figures up to date and check back.'}</p>}
          <ul className="checks">
            {list.map((c) => (
              <li key={c.title} className={c.bad ? 'bad' : undefined}>
                <h3>{c.title}</h3><p>{c.detail}</p>
                <a href={`#${c.tab}`}>Open {c.tab}</a>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Your pensions and investments over your life" intro="In today’s money, so you can compare it with what things cost now. Only investments you’ve ticked for retirement are included.">
          <Chart label="Pensions and investments by age" data={run.years.map((y) => ({ age: y.age, pensions: y.pensions, isas: y.isas }))} x="age" xName="Age" tableEvery={5}
            mark={you.retireAge > you.age ? { x: you.retireAge, text: 'Retire' } : undefined}
            series={[
              { key: 'pensions', name: 'Pensions', color: 'var(--c1)', kind: 'area', stack: true },
              { key: 'isas', name: 'Investments', color: 'var(--c2)', kind: 'area', stack: true },
            ]} />
        </Panel>
      </div></main>
    </>
  );
}
