import { useMemo } from 'react';
import { gbp } from '../lib/format';
import { LIVING_STANDARDS, MIN_PENSION_AGE, STATE_PENSION_WEEK } from '../lib/rates';
import { affordableSpend, chargeCost, extraNeeded, runRetirement } from '../lib/retire';
import { edit } from '../lib/store';
import { newPension, type Pension, type Person } from '../lib/plan';
import { Num, Pick, Remove, Text } from '../ui/fields';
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
          {plan.people.map((p, i) => <PersonPension key={p.id} plan={plan} i={i} />)}
          <Panel title="Assumptions" intro="Nobody knows these for sure. Try changing them to see how much they matter.">
            <div className="form">
              <Num label="Growth before retirement" post="%" value={r.growth} max={15} onChange={set('growth')} />
              <Num label="Growth in retirement" post="%" value={r.growthAfter} max={15} onChange={set('growthAfter')} />
              <Num label="Charges on investments" post="%" value={r.charge} max={5} onChange={set('charge')} />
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
                { key: 'pots', name: 'Your pensions and investments', color: 'var(--c3)', kind: 'bar' },
                { key: 'short', name: 'Missing', color: 'var(--c2)', kind: 'bar' },
              ]} />
          </Panel>
          <Panel title="What’s going in each year">
            <Bars rows={[
              ...plan.people.flatMap((p, i) => [
                { label: `${p.name || 'Person'}: own work pension`, value: sum.pay[i].pensionIn - sum.pay[i].employer },
                ...(sum.pay[i].privateIn > 0 ? [{ label: `${p.name || 'Person'}: private pensions`, value: sum.pay[i].privateIn, note: 'with tax relief' }] : []),
                ...(p.work === 'employed' ? [{ label: `${p.name || 'Person'}: employer`, value: sum.pay[i].employer }] : []),
              ]),
              { label: 'Investments', value: plan.holdings.filter((h) => h.retire).reduce((s, h) => s + h.monthly, 0) * 12 },
            ]} />
            <Note>Work pension payments come from your income page. If your employer matches extra payments, that’s usually the best return you’ll find.</Note>
          </Panel>
          <Panel title="How this is worked out">
            <p>Your pay-ins and the State Pension are assumed to keep up with prices. In retirement, the plan uses tax-free pension room first, then ISAs and other investments, then the rest of your pensions, with a quarter of each pension withdrawal tax free.</p>
            <p>Only investments ticked “Count towards retirement” on the investments page are included. Tax on selling any held outside an ISA isn’t taken off.</p>
            <p>Tax bands are actually frozen for the next few years, so real tax could be a bit higher. From April 2027, most unused pension money also counts towards Inheritance Tax.</p>
            <p>Most pensions can’t be opened before {MIN_PENSION_AGE} (55 until April 2028), so the plan uses {MIN_PENSION_AGE}. A partner’s pay counts until they retire.</p>
          </Panel>
        </div>
      </div></main>
    </>
  );
}

function PersonPension({ plan, i }: { plan: PageProps['plan']; i: number }) {
  const p: Person = plan.people[i];
  const set = (k: 'retireAge' | 'statePensionWeek' | 'statePensionAge' | 'dbPension' | 'dbAge') => (v: number) => edit((d) => { d.people[i][k] = v; });
  const total = p.pensions.reduce((s, x) => s + x.pot, 0);
  return (
    <Panel title={plan.people.length > 1 ? `${p.name || 'Person'}’s pensions` : 'Your pensions'} intro={`${gbp(total)} across ${p.pensions.length === 1 ? 'one pension' : `${p.pensions.length} pensions`}.`}>
      <div className="form">
        <Num label="Retire at" value={p.retireAge} min={40} max={85} onChange={(v) => set('retireAge')(Math.floor(v))} />
      </div>
      {p.pensions.map((x, k) => <PensionForm key={x.id} plan={plan} i={i} k={k} />)}
      <div className="btns"><button type="button" className="btn quiet" onClick={() => edit((d) => { d.people[i].pensions.push(newPension('New pension', 'private', 0, 0, 1)); })}>Add a pension</button></div>
      <div className="item after">
        <header><h3>State Pension and final salary</h3></header>
        <div className="form">
          <Num label="State Pension a week" pre="£" value={p.statePensionWeek} max={1000} onChange={set('statePensionWeek')}
            hint={<>Full amount is £{STATE_PENSION_WEEK.toFixed(2)}. <a href="https://www.gov.uk/check-state-pension" target="_blank" rel="noreferrer">Check yours on GOV.UK</a></>} />
          <Num label="State Pension age" value={p.statePensionAge} min={60} max={80} onChange={(v) => set('statePensionAge')(Math.floor(v))} />
          <Num label="Final salary pension, a year" pre="£" value={p.dbPension} onChange={set('dbPension')} hint="NHS, teachers, council and similar. Before tax" />
          {p.dbPension > 0 && <Num label="Paid from age" value={p.dbAge} min={50} max={80} onChange={(v) => set('dbAge')(Math.floor(v))} />}
        </div>
      </div>
    </Panel>
  );
}

function PensionForm({ plan, i, k }: { plan: PageProps['plan']; i: number; k: number }) {
  const x = plan.people[i].pensions[k];
  const set = <K extends keyof Pension>(key: K, v: Pension[K]) => edit((d) => { d.people[i].pensions[k][key] = v; });
  const cost = x.charge > 0.75 ? chargeCost(plan, i, k) : 0;
  const isPrivate = x.type === 'private';
  return (
    <div className="item">
      <header><h3>{x.name || 'Unnamed pension'}</h3><Remove what={x.name} onClick={() => edit((d) => { d.people[i].pensions.splice(k, 1); })} /></header>
      <div className="form">
        <Text label="Name" value={x.name} onChange={(v) => set('name', v)} />
        <Pick label="Type" value={x.type} options={{ work: 'Work pension', private: 'Private pension' }} onChange={(v) => set('type', v)} />
        <Num label="In it now" pre="£" value={x.pot} onChange={(v) => set('pot', v)} />
        <Num label="Total yearly charges" post="%" value={x.charge} max={5} onChange={(v) => set('charge', v)} hint={isPrivate ? 'Add up advice, product and fund charges. Your yearly statement shows them.' : 'Often 0.3% to 0.75%'} />
        {isPrivate && <Num label="You pay in monthly" pre="£" value={x.monthly} onChange={(v) => set('monthly', v)}
          hint={x.monthly > 0 ? `Tax relief makes it ${gbp(x.monthly / 0.8)}` : 'What leaves your bank. Tax relief is added on top.'} />}
      </div>
      {cost >= 100 && <Note>At {x.charge}% a year, this pension could end up {gbp(cost)} smaller by retirement, in today’s money, than one charging 0.5%. Part of the charge may pay for financial advice, so weigh up what you get for it.</Note>}
      {isPrivate && /sjp|james/i.test(x.name) && <p className="intro">Older SJP pension money can carry an early withdrawal charge of up to 6%, falling to nothing after six years. Ask SJP for your figure before moving anything.</p>}
    </div>
  );
}
