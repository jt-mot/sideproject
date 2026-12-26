import { gbp, monthAhead, span } from '../lib/format';
import { dealCost, runMortgage } from '../lib/loans';
import { edit } from '../lib/store';
import { Num, Pick, Tick } from '../ui/fields';
import { Chart, Figs, Hero, Note, Panel } from '../ui/parts';
import type { PageProps } from './types';

export default function Mortgage({ plan }: PageProps) {
  const m = plan.mortgage;
  const set = <K extends keyof typeof m>(k: K, v: (typeof m)[K]) => edit((d) => { d.mortgage[k] = v; });
  const base = runMortgage(m);
  const run = runMortgage(m, m.overpay);
  const ltv = m.homeValue > 0 ? (m.balance / m.homeValue) * 100 : 0;
  const data = base.yearly.map((b, y) => ({ year: y, normal: b, over: run.yearly[y] }));
  // The balance and term left when the current deal ends: that is what a new rate applies to.
  const start = Math.min(m.fixMonths, Math.round(m.years * 12) - 1);
  const atEnd = run.monthly[start];
  const yearsLeft = m.years - start / 12;
  const rates = [-1, 0, 1, 2, 3].map((x) => m.laterRate + x).filter((r) => r >= 0);
  const at = (rate: number) => runMortgage({ ...m, balance: atEnd, years: yearsLeft, rate, fixMonths: 0 }).first;
  const c = plan.compare;
  const a = dealCost(atEnd, c.rateA, c.feeA, yearsLeft, c.years);
  const b = dealCost(atEnd, c.rateB, c.feeB, yearsLeft, c.years);
  const setC = (k: keyof typeof c) => (v: number) => edit((d) => { d.compare[k] = v; });
  const active = m.has && m.balance > 0;
  return (
    <>
      <Hero title={!active ? 'Add your mortgage' : m.interestOnly ? `You’ll still owe ${gbp(run.yearly.at(-1)!)} at the end` : `Mortgage-free in ${monthAhead(run.months)}`}>
        <p>{!active ? 'No mortgage? Leave this off, and put any rent in your budget. Planning to buy? See the Buying page.'
          : `${gbp(run.first + m.overpay)} a month now, and about ${gbp(run.interest)} of interest still to pay.`}</p>
      </Hero>
      <main className="wrap"><div className="cols">
        <Panel title="Your mortgage">
          <Tick label="I own a home" value={m.has} onChange={(v) => set('has', v)} />
          {m.has && <div className="form">
            <Num label="Home’s value" pre="£" value={m.homeValue} onChange={(v) => set('homeValue', v)} />
            <Num label="Still owed" pre="£" value={m.balance} onChange={(v) => set('balance', v)} hint="Enter 0 if it’s paid off" />
            <Num label="Interest rate now" post="%" value={m.rate} max={30} onChange={(v) => set('rate', v)} />
            <Num label="Years left" value={m.years} min={1} max={40} onChange={(v) => set('years', v)} />
            <Num label="Months until your deal ends" value={m.fixMonths} max={480} onChange={(v) => set('fixMonths', Math.floor(v))} hint="Enter 0 if your rate isn’t fixed" />
            <Num label="Rate you expect after that" post="%" value={m.laterRate} max={30} onChange={(v) => set('laterRate', v)} hint="Average new fixes were about 5.9% in mid-December 2026" />
            <Pick label="Type" value={m.interestOnly ? 'io' : 'rep'} options={{ rep: 'Repayment', io: 'Interest only' }} onChange={(v) => set('interestOnly', v === 'io')} />
            <Num label="Overpay each month" pre="£" value={m.overpay} onChange={(v) => set('overpay', v)} />
          </div>}
        </Panel>
        {active && <Panel title={m.overpay > 0 ? 'What overpaying does' : 'How the balance falls'}>
          <Figs items={[
            { label: 'Payment now', value: gbp(run.first), note: m.fixMonths > 0 ? `until ${monthAhead(m.fixMonths)}` : undefined },
            ...(m.fixMonths > 0 ? [{ label: 'Payment after', value: gbp(run.later), note: `at ${m.laterRate}%` }] : []),
            { label: 'Loan to value', value: `${ltv.toFixed(0)}%`, note: 'lower usually means better rates' },
            ...(m.overpay > 0 ? [{ label: 'Interest saved', value: gbp(base.interest - run.interest), note: run.months < base.months ? `and done ${span(base.months - run.months)} early` : undefined }] : []),
          ]} />
          <Chart label="Mortgage balance by year" data={data} x="year" xName="Years from now" series={[
            { key: 'normal', name: m.overpay > 0 ? 'Without overpaying' : 'Still owed', color: 'var(--c1)', kind: m.overpay > 0 ? 'line' : 'area' },
            ...(m.overpay > 0 ? [{ key: 'over', name: 'With overpaying', color: 'var(--c2)', kind: 'line' as const }] : []),
          ]} />
          {m.overpay === 0 && <Note>Try putting £50 or £100 in “Overpay each month” to see the difference it makes.</Note>}
          {m.overpay * 12 > m.balance * 0.1 && <Note bad>Many fixed deals charge a fee if you overpay more than 10% of the balance in a year. Check yours.</Note>}
          {m.interestOnly && <Note bad>With interest only, you need a separate plan to pay off the {gbp(run.yearly.at(-1)!)} at the end.</Note>}
        </Panel>}
      </div>
      {active && <div className="cols even">
        <Panel title="What if rates change?" intro={`Your payment ${m.fixMonths > 0 ? 'when your deal ends' : 'from now'}, compared with today’s ${gbp(run.first)}.`}>
          <div className="scroll"><table>
            <thead><tr><th>New rate</th><th>Monthly payment</th><th>Difference</th></tr></thead>
            <tbody>{rates.map((r) => <tr key={r} className={r === m.laterRate ? 'total' : undefined}><td>{+r.toFixed(2)}%</td><td>{gbp(at(r))}</td><td>{at(r) >= run.first ? '+' : ''}{gbp(at(r) - run.first)}</td></tr>)}</tbody>
          </table></div>
        </Panel>
        <Panel title="Compare two deals" intro="A lower rate with a big fee isn’t always cheaper. This counts the interest and the fee over the whole deal, assuming repayment.">
          <div className="form">
            <Num label="Deal A rate" post="%" value={c.rateA} max={30} onChange={setC('rateA')} />
            <Num label="Deal A fee" pre="£" value={c.feeA} onChange={setC('feeA')} />
            <Num label="Deal B rate" post="%" value={c.rateB} max={30} onChange={setC('rateB')} />
            <Num label="Deal B fee" pre="£" value={c.feeB} onChange={setC('feeB')} />
            <Num label="Deal length in years" value={c.years} min={1} max={15} onChange={setC('years')} />
          </div>
          <Figs items={[
            { label: 'Deal A costs', value: gbp(a.cost), note: `${gbp(a.pay)} a month` },
            { label: 'Deal B costs', value: gbp(b.cost), note: `${gbp(b.pay)} a month` },
          ]} />
          <Note>{Math.abs(a.cost - b.cost) < 1 ? 'They cost the same.' : `Deal ${a.cost < b.cost ? 'A' : 'B'} is ${gbp(Math.abs(a.cost - b.cost))} cheaper over ${c.years} years.`}</Note>
        </Panel>
      </div>}
      </main>
    </>
  );
}
