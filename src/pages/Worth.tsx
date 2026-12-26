import { gbp } from '../lib/format';
import { newId } from '../lib/plan';
import { edit } from '../lib/store';
import { Num, Remove, Text } from '../ui/fields';
import { Bars, Chart, Hero, Panel } from '../ui/parts';
import type { PageProps } from './types';

export default function Worth({ plan, sum }: PageProps) {
  const record = () => edit((d) => {
    const n = new Date();
    const date = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
    d.history = d.history.filter((h) => h.date !== date);
    d.history.push({ id: newId(), date, owned: Math.round(sum.totalOwned), owed: Math.round(sum.totalOwed) });
    d.history.sort((a, b) => a.date.localeCompare(b.date));
  });
  const day = (d: string) => new Date(`${d}T12:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const first = plan.history[0];
  const last = plan.history.at(-1);
  return (
    <>
      <Hero title={`You’re worth ${gbp(sum.worth)}`}>
        <p>You own {gbp(sum.totalOwned)} and owe {gbp(sum.totalOwed)}. Watching this once a month is the simplest way to see if things are improving.</p>
      </Hero>
      <main className="wrap"><div className="cols even">
        <div>
          <Panel title="What you own" intro="Filled in from your other pages.">
            <Bars rows={[
              { label: 'Home', value: sum.owned.home }, { label: 'Pensions', value: sum.owned.pensions },
              { label: 'Investments', value: sum.owned.investments }, { label: 'Savings', value: sum.owned.savings },
              { label: 'Other things', value: sum.owned.other },
            ]} />
          </Panel>
          <Panel title="What you owe">
            <Bars max={Math.max(1, sum.owned.home, sum.owned.pensions, sum.totalOwed)} rows={[
              { label: 'Mortgage', value: sum.owed.mortgage }, { label: 'Other debts', value: sum.owed.debts },
            ]} />
            <p className="intro">Student loans aren’t counted, because you only repay them out of earnings.</p>
          </Panel>
        </div>
        <div>
          <Panel title="Other things you own" intro="Cars, Premium Bonds, current account balances, valuables. Bitcoin and VCTs go on the investments page.">
            {plan.others.map((o, i) => (
              <div className="line two" key={o.id}>
                <Text bare label="What it is" value={o.name} onChange={(v) => edit((d) => { d.others[i].name = v; })} />
                <Num bare label={`${o.name || 'Item'} value`} pre="£" value={o.value} onChange={(v) => edit((d) => { d.others[i].value = v; })} />
                <Remove what={o.name} onClick={() => edit((d) => { d.others.splice(i, 1); })} />
              </div>
            ))}
            <div className="btns"><button type="button" className="btn quiet" onClick={() => edit((d) => { d.others.push({ id: newId(), name: '', value: 0 }); })}>Add something</button></div>
          </Panel>
          <Panel title="Track it over time" intro="Update your balances, then record today’s total. Do it monthly and a line will build up.">
            <button type="button" className="btn" onClick={record}>Record today’s total</button>
            {plan.history.length > 1 && first && last && (
              <Chart label="Net worth at each record" x="n" xName="Record" data={plan.history.map((h, i) => ({ n: i + 1, worth: h.owned - h.owed }))}
                series={[{ key: 'worth', name: 'Net worth', color: 'var(--c1)', kind: 'line' }]} />
            )}
            {plan.history.length > 0 && <div className="scroll" style={{ marginTop: 14 }}><table>
              <thead><tr><th>Date</th><th>Own</th><th>Owe</th><th>Worth</th><th /></tr></thead>
              <tbody>{plan.history.map((h, i) => (
                <tr key={h.id}><td>{day(h.date)}</td><td>{gbp(h.owned)}</td><td>{gbp(h.owed)}</td><td>{gbp(h.owned - h.owed)}</td>
                  <td><Remove what={`the ${day(h.date)} record`} onClick={() => edit((d) => { d.history.splice(i, 1); })} /></td></tr>
              )).reverse()}</tbody>
            </table></div>}
          </Panel>
        </div>
      </div></main>
    </>
  );
}
