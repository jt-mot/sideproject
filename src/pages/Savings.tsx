import { useState } from 'react';
import { gbp, monthAhead } from '../lib/format';
import { newId, type Pot, type PotKind } from '../lib/plan';
import { FSCS_LIMIT, ISA_LIMIT, LISA_LIMIT } from '../lib/rates';
import { growPot, monthlyNeeded, monthsToTarget } from '../lib/savings';
import { edit } from '../lib/store';
import { Num, Pick, Remove, Text, Tick } from '../ui/fields';
import { Chart, Figs, Hero, Meter, Note, Panel } from '../ui/parts';
import type { PageProps } from './types';

const KINDS: Record<PotKind, string> = { savings: 'Savings account', cashISA: 'Cash ISA', lisa: 'Lifetime ISA' };

export default function Savings({ plan, sum }: PageProps) {
  const adults = plan.people.length;
  const isaYear = (plan.pots.filter((p) => p.kind !== 'savings').reduce((s, p) => s + p.monthly, 0) + plan.holdings.filter((h) => h.asset === 'isa').reduce((s, h) => s + h.monthly, 0)) * 12;
  const interest = plan.pots.filter((p) => p.kind === 'savings').reduce((s, p) => s + (p.saved * p.rate) / 100, 0);
  const taxFree = sum.pay.reduce((s, t) => s + (t.adjusted > 125140 ? 0 : t.adjusted > 50270 ? 500 : 1000), 0);
  const grown = plan.pots.map((p) => growPot(p, 120));
  const paid = plan.pots.reduce((s, p) => s + p.monthly, 0);
  const data = Array.from({ length: 11 }, (_, y) => ({
    year: y, total: grown.reduce((s, g) => s + g[y * 12], 0), put: sum.owned.savings + paid * 12 * y,
  }));
  const goal = sum.essentials * plan.emergencyMonths;
  return (
    <>
      <Hero title={`${gbp(sum.owned.savings)} saved, and ${gbp(paid)} a month going in`}>
        <p>In ten years that could be about {gbp(data[10].total)} if you keep it up and don’t dip in.</p>
      </Hero>
      <main className="wrap"><div className="cols even">
        <Panel title="Your savings goals">
          {plan.pots.map((p, i) => <PotForm key={p.id} p={p} i={i} />)}
          <div className="btns"><button type="button" className="btn quiet" onClick={() => edit((d) => {
            d.pots.push({ id: newId(), name: 'New goal', kind: 'savings', saved: 0, target: 1000, monthly: 50, rate: 4, emergency: false });
          })}>Add a goal</button></div>
        </Panel>
        <div>
          <Panel title="Emergency money" intro="Enough to cover your essentials if your income stopped. Three to six months is the usual advice.">
            <Meter value={sum.emergency} max={goal} label="Emergency money saved" />
            <Figs items={[
              { label: 'Set aside', value: gbp(sum.emergency), note: sum.cover === null ? undefined : `${sum.cover.toFixed(1)} months of essentials` },
              { label: 'Your aim', value: gbp(goal), note: `${gbp(sum.essentials)} × ${plan.emergencyMonths} months` },
            ]} />
            <div className="form"><Num label="Months you’d like covered" value={plan.emergencyMonths} max={24} onChange={(v) => edit((d) => { d.emergencyMonths = v; })} /></div>
          </Panel>
          <Panel title="How your savings could grow">
            <Chart label="Savings over the next ten years" data={data} x="year" xName="Years from now" series={[
              { key: 'total', name: 'With interest', color: 'var(--c1)', kind: 'line' },
              { key: 'put', name: 'Just what you put in', color: 'var(--c2)', kind: 'line' },
            ]} />
          </Panel>
          <Panel title="ISA allowance" intro={`ISAs keep your interest and growth free of tax. Each adult can pay in ${gbp(ISA_LIMIT)} a tax year, across all their ISAs.`}>
            <Meter value={isaYear} max={ISA_LIMIT * adults} label="ISA allowance used" />
            <p>You’re on course to use {gbp(isaYear)} of {gbp(ISA_LIMIT * adults)} a year, counting the ISAs here and on the investments page.</p>
            {isaYear > ISA_LIMIT * adults && <Note bad>That’s over the limit, so some of it would have to go elsewhere.</Note>}
            {interest > taxFree && <Note bad>Your ordinary savings earn about {gbp(interest)} a year, and roughly {gbp(taxFree)} of that is tax free. A cash ISA would shelter the rest.</Note>}
          </Panel>
        </div>
      </div></main>
    </>
  );
}

function PotForm({ p, i }: { p: Pot; i: number }) {
  const [by, setBy] = useState(12);
  const months = monthsToTarget(p);
  const set = <K extends keyof Pot>(k: K, v: Pot[K]) => edit((d) => { d.pots[i][k] = v; });
  return (
    <div className="item">
      <header><h3>{p.name || 'Unnamed goal'}</h3><Remove what={p.name} onClick={() => edit((d) => { d.pots.splice(i, 1); })} /></header>
      {p.target > 0 && <>
        <Meter value={p.saved} max={p.target} label={`${p.name} progress`} />
        <p>{months === 0 ? 'You’ve reached this one.' : months === null ? 'At this rate you won’t reach it. Try paying in more each month.'
          : <>On track for <strong>{monthAhead(months)}</strong>.</>}</p>
      </>}
      <div className="form">
        <Text label="Name" value={p.name} onChange={(v) => set('name', v)} />
        <Pick label="Where it’s kept" value={p.kind} options={KINDS} onChange={(v) => set('kind', v)} />
        <Num label="Saved so far" pre="£" value={p.saved} onChange={(v) => set('saved', v)} />
        <Num label="Target" pre="£" value={p.target} onChange={(v) => set('target', v)} />
        <Num label="You pay in monthly" pre="£" value={p.monthly} onChange={(v) => set('monthly', v)} />
        <Num label="Interest rate" post="%" value={p.rate} max={30} onChange={(v) => set('rate', v)} />
        {months !== 0 && p.target > 0 && (
          <Num label="Want it sooner? Months from now" value={by} min={1} max={600} onChange={(v) => setBy(Math.max(1, Math.floor(v)))}
            hint={<>You’d need to pay in {gbp(monthlyNeeded(p, by))} a month.</>} />
        )}
      </div>
      <Tick label="Counts as emergency money" value={p.emergency} onChange={(v) => set('emergency', v)} />
      {p.kind === 'lisa' && <Note>The government adds 25% to what you pay in, up to {gbp(LISA_LIMIT)} a year. You must open one before 40. Taking money out for anything but a first home or life after 60 costs 25% of the withdrawal.</Note>}
      {p.saved > FSCS_LIMIT && <Note bad>Only {gbp(FSCS_LIMIT)} per person at each banking group is protected if it fails. Consider splitting this up.</Note>}
    </div>
  );
}
