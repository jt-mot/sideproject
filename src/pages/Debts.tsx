import { gbp, monthAhead, span } from '../lib/format';
import { runDebts } from '../lib/loans';
import { newId } from '../lib/plan';
import { edit } from '../lib/store';
import { Num, Pick, Remove, Text } from '../ui/fields';
import { Chart, Figs, Hero, Note, Panel } from '../ui/parts';
import type { PageProps } from './types';

export default function Debts({ plan, sum }: PageProps) {
  const run = runDebts(plan.debts, plan.debtExtra, plan.strategy);
  const other = plan.strategy === 'avalanche' ? 'snowball' : 'avalanche';
  const alt = runDebts(plan.debts, plan.debtExtra, other);
  const plain = runDebts(plan.debts, 0, plan.strategy);
  const owe = sum.owed.debts;
  const step = Math.max(1, Math.ceil(run.balances.length / 60));
  const data = run.balances.map((b, m) => ({ month: m, owed: b })).filter((r) => r.month % step === 0 || r.month === run.months);
  const title = owe === 0 ? 'No debts to clear' : run.stuck ? 'Your payments don’t cover the interest' : `Debt-free by ${monthAhead(run.months)}`;
  return (
    <>
      <Hero title={title}>
        <p>{owe === 0 ? 'Add credit cards, loans or car finance here. Your mortgage has its own page, and student loans are on the income page.'
          : run.stuck ? 'The amount you owe is growing or barely moving. Try raising the monthly payments.'
            : `${gbp(owe)} to pay off, plus about ${gbp(run.interest)} in interest along the way.`}</p>
      </Hero>
      <main className="wrap"><div className="cols even">
        <Panel title="What you owe" intro="Cards, loans, overdrafts and car finance.">
          {plan.debts.map((d, i) => (
            <div className="item" key={d.id}>
              <header><h3>{d.name || 'Unnamed debt'}</h3><Remove what={d.name} onClick={() => edit((p) => { p.debts.splice(i, 1); })} /></header>
              <div className="form">
                <Text label="Name" value={d.name} onChange={(v) => edit((p) => { p.debts[i].name = v; })} />
                <Num label="Amount owed" pre="£" value={d.balance} onChange={(v) => edit((p) => { p.debts[i].balance = v; })} />
                <Num label="Interest rate (APR)" post="%" value={d.apr} max={2000} onChange={(v) => edit((p) => { p.debts[i].apr = v; })} />
                <Num label="Monthly payment" pre="£" value={d.payment} onChange={(v) => edit((p) => { p.debts[i].payment = v; })} />
              </div>
            </div>
          ))}
          <div className="btns"><button type="button" className="btn quiet" onClick={() => edit((p) => { p.debts.push({ id: newId(), name: 'New debt', balance: 0, apr: 20, payment: 0 }); })}>Add a debt</button></div>
        </Panel>
        {owe > 0 && <div>
          <Panel title="Your payoff plan" intro="As each debt is cleared, its payment moves on to the next one.">
            <div className="form">
              <Num label="Extra you can pay each month" pre="£" value={plan.debtExtra} onChange={(v) => edit((p) => { p.debtExtra = v; })} />
              <Pick label="Put spare money on" value={plan.strategy} options={{ avalanche: 'Highest interest first', snowball: 'Smallest debt first' }}
                onChange={(v) => edit((p) => { p.strategy = v; })} />
            </div>
            {!run.stuck && <>
              <Figs items={[
                { label: 'Time to clear', value: span(run.months) },
                { label: 'Interest you’ll pay', value: gbp(run.interest) },
                ...(plan.debtExtra > 0 && !plain.stuck ? [{ label: 'Saved by paying extra', value: gbp(plain.interest - run.interest), note: plain.months > run.months ? `and ${span(plain.months - run.months)} sooner` : undefined }] : []),
              ]} />
              <div className="scroll"><table>
                <thead><tr><th>Cleared in this order</th><th>When</th></tr></thead>
                <tbody>{run.order.map((o, i) => <tr key={i}><td>{o.name}</td><td>{monthAhead(o.month)}</td></tr>)}</tbody>
              </table></div>
              {plan.debts.length > 1 && !alt.stuck && (
                <p className="intro" style={{ marginTop: 14 }}>
                  {Math.abs(alt.interest - run.interest) < 1 ? 'Both methods cost the same for your debts.'
                    : `The other method would cost ${gbp(Math.abs(alt.interest - run.interest))} ${alt.interest > run.interest ? 'more' : 'less'} in interest.`}
                </p>
              )}
            </>}
            {run.stuck && <Note bad>If you’re struggling, StepChange and National Debtline give free, confidential advice.</Note>}
          </Panel>
          <Panel title="How the balance falls">
            <Chart label="Total owed each month" data={data} x="month" xName="Months from now" series={[{ key: 'owed', name: 'Total owed', color: 'var(--c1)', kind: 'area' }]} />
          </Panel>
        </div>}
      </div></main>
    </>
  );
}
