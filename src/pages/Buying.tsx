import { gbp } from '../lib/format';
import { payment } from '../lib/loans';
import { PROPERTY_TAX } from '../lib/rates';
import { edit } from '../lib/store';
import { propertyTax } from '../lib/tax';
import { Num, Pick } from '../ui/fields';
import { Bars, Figs, Hero, Note, Panel } from '../ui/parts';
import type { PageProps } from './types';

export default function Buying({ plan, sum }: PageProps) {
  const b = plan.buying;
  const set = <K extends keyof typeof b>(k: K, v: (typeof b)[K]) => edit((d) => { d.buying[k] = v; });
  const tax = propertyTax(b.price, b.nation, b.buyer);
  const loan = Math.max(0, b.price - b.deposit);
  const pay = payment(loan, b.rate, b.years * 12);
  const stress = payment(loan, b.rate + 2, b.years * 12);
  const gross = sum.pay.reduce((s, t) => s + t.gross, 0);
  const multiple = gross > 0 ? loan / gross : 0;
  return (
    <>
      <Hero title={`You’d need about ${gbp(b.deposit + tax + b.costs)} in cash`}>
        <p>To buy at {gbp(b.price)}, with a mortgage of {gbp(loan)} costing about {gbp(pay)} a month.</p>
      </Hero>
      <main className="wrap"><div className="cols">
        <Panel title="The home" intro="A separate “what if”. Nothing here changes your budget.">
          <div className="form">
            <Num label="Price" pre="£" value={b.price} onChange={(v) => set('price', v)} />
            <Num label="Your deposit" pre="£" value={b.deposit} onChange={(v) => set('deposit', v)} />
            <Pick label="Where" value={b.nation} options={{ england: 'England or NI', scotland: 'Scotland', wales: 'Wales' }} onChange={(v) => set('nation', v)} />
            <Pick label="You are" value={b.buyer} options={{ first: 'A first-time buyer', mover: 'Moving home', additional: 'Buying an extra property' }} onChange={(v) => set('buyer', v)} />
            <Num label="Mortgage rate" post="%" value={b.rate} max={30} onChange={(v) => set('rate', v)} />
            <Num label="Mortgage length in years" value={b.years} min={1} max={40} onChange={(v) => set('years', v)} />
            <Num label="Legal, survey and moving costs" pre="£" value={b.costs} onChange={(v) => set('costs', v)} />
          </div>
        </Panel>
        <div>
          <Panel title="Cash you’d need up front">
            <Bars rows={[{ label: 'Deposit', value: b.deposit }, { label: PROPERTY_TAX[b.nation].name, value: tax }, { label: 'Other costs', value: b.costs }]} />
            {b.nation === 'wales' && b.buyer === 'first' && <p className="intro">Wales has no first-time buyer discount, but nobody buying a main home pays tax on the first £225,000.</p>}
          </Panel>
          <Panel title="Could you afford it?">
            <Figs items={[
              { label: 'Monthly payment', value: gbp(pay), note: plan.mortgage.has ? `you pay ${gbp(sum.mortgage)} now` : undefined },
              { label: 'If rates rose 2%', value: gbp(stress) },
              { label: 'Deposit', value: b.price > 0 ? `${((b.deposit / b.price) * 100).toFixed(0)}%` : '0%', note: '10% or more opens up better rates' },
              { label: 'Loan vs income', value: gross ? `${multiple.toFixed(1)}×` : 'Add income', note: 'lenders often stop around 4.5×', bad: multiple > 4.5 },
            ]} />
            {multiple > 4.5 && <Note bad>At 4.5 times your household income, you could borrow about {gbp(gross * 4.5)}.</Note>}
          </Panel>
        </div>
      </div></main>
    </>
  );
}
