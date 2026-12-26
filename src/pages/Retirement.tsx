import { useMemo } from 'react';
import { gbp } from '../lib/format';
import { LIVING_STANDARDS, MIN_PENSION_AGE, STATE_PENSION_WEEK } from '../lib/rates';
import { affordableSpend, extraNeeded, runRetirement } from '../lib/retire';
import { edit } from '../lib/store';
import type { Person } from '../lib/plan';
import { Num } from '../ui/fields';
import { Bars, Chart, Figs, Hero, Note, Panel } from '../ui/parts';
import type { PageProps } from './types';

export default function Retirement({ plan, sum, run }: PageProps) {
  const r = plan.retirement;
  const you = plan.people[0];
  const { low, high, afford, extra } = useMemo(() => ({
    low: runRetirement(plan, { growthShift: -2 }), high: runRetirement(plan, { growthShift: 2 }),
    afford: affordableSpend(plan), extra: extraNeeded(plan),
  }), [plan]);
  const set = (k: keyof typeof r) => (v: number) => edit((d) => { d.retirement[k] = v; });
  const levels = LIVING_STANDARDS[plan.people.length > 1 ? 'two' : 'one'];
  const end = Math.max(r.planTo, you.age);
  const start = Math.max(you.retireAge, you.age);
  const income = run.years.filter((y) => y.age >= start);
  return (
    <>
      <Hero title={run.shortAge === null ? `Your money should last past ${end}` : `Your money runs short at ${run.shortAge}`}>
        <p>Retiring at {start} and spending {gbp(r.spend)} a year after tax. Everything on this page is in today’s money.</p>
        <Figs items={[
          { label: `Your pot at ${start}`, value: gbp(run.potAtRetirement), note: 'pensions and investments' },
          { label: 'You could spend', value: `${gbp(afford)} a year`, note: `${gbp(afford / 12)} a month, lasting to ${end}`, bad: afford < r.spend },
          { label: 'To hit your target', value: run.shortAge === null ? 'On track' : extra === null ? 'Rethink the plan' : `${gbp(Math.ceil(extra))} a month`, note: run.shortAge === null ? 'no extra needed' : extra === null ? 'saving alone won’t close the gap' : 'extra into investments from now' },
        ]} />
      </Hero>
      <main className="wrap"><div className="cols">
        <div>
          <Panel title="Your target">
            <div className="form">
              <Num label="Spending in retirement, a year" pre="£" value={r.spend} onChange={set('spend')} hint="After tax, for the whole household. Leave out mortgage or rent only if they’ll be gone." />
              <Num label="Plan until age" value={r.planTo} min={60} max={110} onChange={set('planTo')} />
            </div>
            <p style={{ marginTop: 18 }}>Or start from a Pensions UK living standard for {plan.people.length > 1 ? 'a couple' : 'one person'}:</p>
            <div className="btns" style={{ marginTop: 0 }}>{Object.entries(levels).map(([k, v]) => (
              <button type="button" key={k} className="btn quiet" aria-pressed={r.spend === v} onClick={() => set('spend')(v)}>{k} {gbp(v)}</button>
            ))}</div>
          </Panel>
          {plan.people.map((p, i) => <PersonPension key={p.id} p={p} i={i} many={plan.people.length > 1} />)}
          <Panel title="ISAs and investments" intro="Money you’re investing for later. Keep short-term savings on the savings page.">
            <div className="form">
              <Num label="Invested now" pre="£" value={plan.investments} onChange={(v) => edit((d) => { d.investments = v; })} />
              <Num label="You invest monthly" pre="£" value={plan.investMonthly} onChange={(v) => edit((d) => { d.investMonthly = v; })} />
            </div>
          </Panel>
          <Panel title="Assumptions" intro="Nobody knows these for sure. Try changing them to see how much they matter.">
            <div className="form">
              <Num label="Growth before retirement" post="%" value={r.growth} max={15} onChange={set('growth')} />
              <Num label="Growth in retirement" post="%" value={r.growthAfter} max={15} onChange={set('growthAfter')} />
              <Num label="Pension and fund charges" post="%" value={r.charge} max={5} onChange={set('charge')} />
              <Num label="Rising prices (inflation)" post="%" value={r.inflation} max={15} onChange={set('inflation')} />
            </div>
          </Panel>
        </div>
        <div>
          <Panel title="How your pot could change" intro="Investments don’t grow in a straight line, so look at the range and not just the middle.">
            <Chart label="Pension and investment pot by age under three growth rates" x="age" xName="Age" tableEvery={5}
              data={run.years.map((y, i) => ({ age: y.age, low: low.years[i].total, mid: y.total, high: high.years[i].total }))}
              mark={you.retireAge > you.age ? { x: you.retireAge, text: 'Retire' } : undefined}
              series={[
                { key: 'mid', name: 'As expected', color: 'var(--c1)' },
                { key: 'low', name: 'Growth 2% lower', color: 'var(--c2)' },
                { key: 'high', name: 'Growth 2% higher', color: 'var(--c3)' },
              ]} />
            {run.shortAge === null && low.shortAge !== null && <Note>If growth were 2% a year lower, the money would run short at {low.shortAge}.</Note>}
            {run.gap && <Note bad>You’d stop work before your pension opens at {MIN_PENSION_AGE}, and your ISAs don’t stretch that far.</Note>}
          </Panel>
          <Panel title="Where your spending money comes from">
            <Chart label="Yearly retirement income by source" x="age" xName="Age" tableEvery={5}
              data={income.map((y) => ({ age: y.age, state: Math.min(y.state, r.spend), pots: y.fromPots, short: y.short }))}
              mark={{ y: r.spend, text: `Target ${gbp(r.spend)}` }}
              series={[
                { key: 'state', name: 'State Pension and other fixed income', color: 'var(--c1)', kind: 'bar' },
                { key: 'pots', name: 'Your pensions and ISAs', color: 'var(--c3)', kind: 'bar' },
                { key: 'short', name: 'Missing', color: 'var(--c2)', kind: 'bar' },
              ]} />
          </Panel>
          <Panel title="What’s going in each year">
            <Bars rows={[
              ...plan.people.flatMap((p, i) => [
                { label: `${p.name || 'Person'}: own pension`, value: sum.pay[i].pensionIn - sum.pay[i].employer },
                ...(p.work === 'employed' ? [{ label: `${p.name || 'Person'}: employer`, value: sum.pay[i].employer }] : []),
              ]),
              { label: 'ISAs and investments', value: plan.investMonthly * 12 },
            ]} />
            <Note>Pension payments come from your income page. If your employer matches extra payments, that’s usually the best return you’ll find.</Note>
          </Panel>
          <Panel title="How this is worked out">
            <p>Your pay-ins and the State Pension are assumed to keep up with prices. In retirement, the plan uses tax-free pension room first, then ISAs, then the rest of your pensions, with a quarter of each pension withdrawal tax free.</p>
            <p>Tax bands are actually frozen for the next few years, so real tax could be a bit higher. From April 2027, most unused pension money also counts towards Inheritance Tax.</p>
            <p>Most pensions can’t be opened before {MIN_PENSION_AGE} (55 until April 2028), so the plan uses {MIN_PENSION_AGE}. A partner’s pay counts until they retire.</p>
          </Panel>
        </div>
      </div></main>
    </>
  );
}

function PersonPension({ p, i, many }: { p: Person; i: number; many: boolean }) {
  const set = (k: 'pensionPot' | 'retireAge' | 'statePensionWeek' | 'statePensionAge' | 'dbPension' | 'dbAge') => (v: number) => edit((d) => { d.people[i][k] = v; });
  return (
    <Panel title={many ? `${p.name || 'Person'}’s pensions` : 'Your pensions'}>
      <div className="form">
        <Num label="Retire at" value={p.retireAge} min={40} max={85} onChange={(v) => set('retireAge')(Math.floor(v))} />
        <Num label="In pension pots now" pre="£" value={p.pensionPot} onChange={set('pensionPot')} hint="Workplace and personal, added together" />
        <Num label="State Pension a week" pre="£" value={p.statePensionWeek} max={1000} onChange={set('statePensionWeek')}
          hint={<>Full amount is £{STATE_PENSION_WEEK.toFixed(2)}. <a href="https://www.gov.uk/check-state-pension" target="_blank" rel="noreferrer">Check yours on GOV.UK</a></>} />
        <Num label="State Pension age" value={p.statePensionAge} min={60} max={80} onChange={(v) => set('statePensionAge')(Math.floor(v))} />
        <Num label="Final salary pension, a year" pre="£" value={p.dbPension} onChange={set('dbPension')} hint="NHS, teachers, council and similar. Before tax" />
        {p.dbPension > 0 && <Num label="Paid from age" value={p.dbAge} min={50} max={80} onChange={(v) => set('dbAge')(Math.floor(v))} />}
      </div>
    </Panel>
  );
}
