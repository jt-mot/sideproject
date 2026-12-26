import { gbp } from '../lib/format';
import { newId, type Expense, type Freq } from '../lib/plan';
import { edit } from '../lib/store';
import { monthly } from '../lib/summary';
import { Num, Pick, Remove, Text } from '../ui/fields';
import { Bars, Figs, Hero, Note, Panel } from '../ui/parts';
import type { PageProps } from './types';

const FREQ: Record<Freq, string> = { week: 'a week', month: 'a month', quarter: 'a quarter', year: 'a year' };

export default function Budget({ plan, sum }: PageProps) {
  const lumpy = plan.expenses.filter((e) => e.freq === 'year' || e.freq === 'quarter').reduce((s, e) => s + monthly(e.amount, e.freq), 0);
  const out = sum.income - sum.left;
  const needs = sum.essentials;
  const saves = Math.max(0, sum.income - needs - sum.wants);
  const pct = (n: number) => (sum.income > 0 ? `${Math.round((n / sum.income) * 100)}% of income` : '');
  return (
    <>
      <Hero title={sum.left >= -0.5 ? `${gbp(out)} of ${gbp(sum.income)} is spoken for` : `Your plan costs ${gbp(-sum.left)} more than you bring in`}>
        <p>Every month, once bills, borrowing and saving are counted.</p>
      </Hero>
      <main className="wrap"><div className="cols wide">
        <div>
          <Group title="Needs" intro="Things you’d still pay if money got tight." group="need" list={plan.expenses} total={sum.needs} />
          <Group title="Wants" intro="Things you could cut back on." group="want" list={plan.expenses} total={sum.wants} />
        </div>
        <div>
          <Panel title="The full picture" intro="The mortgage, debts and savings come from their own pages, so don’t add them again here.">
            <Bars rows={[
              { label: 'Needs', value: sum.needs }, { label: 'Wants', value: sum.wants },
              { label: 'Mortgage', value: sum.mortgage }, { label: 'Debt payments', value: sum.debtPay },
              { label: 'Saving and investing', value: sum.saving },
            ]} />
            <Figs items={[{ label: sum.left < -0.5 ? 'Short each month' : 'Left each month', value: gbp(Math.abs(sum.left)), bad: sum.left < -0.5 },
              { label: 'Left for the year', value: gbp(sum.left * 12) }]} />
            {lumpy > 0 && <Note>Put {gbp(lumpy)} aside each month and your yearly and quarterly bills won’t catch you out.</Note>}
          </Panel>
          <Panel title="How you compare with 50/30/20" intro="A common rule of thumb: about half of take-home pay on needs, up to 30% on wants, and at least 20% saved or paying off debt faster.">
            <Bars max={Math.max(sum.income, needs)} rows={[
              { label: 'Needs (aim 50%)', value: needs, note: pct(needs) },
              { label: 'Wants (aim 30%)', value: sum.wants, note: pct(sum.wants) },
              { label: 'Everything else (20%)', value: saves, note: pct(saves) },
            ]} />
            <p className="intro">Needs here includes your mortgage and regular debt payments.</p>
          </Panel>
        </div>
      </div></main>
    </>
  );
}

function Group({ title, intro, group, list, total }: { title: string; intro: string; group: Expense['group']; list: Expense[]; total: number }) {
  return (
    <Panel title={`${title}: ${gbp(total)} a month`} intro={intro}>
      <div className="lines">
      <div className="line head"><span>What for</span><span>Amount</span><span>How often</span><span>Monthly</span></div>
      {list.map((e, i) => e.group === group && (
        <div className="line" key={e.id}>
          <Text bare label="What for" value={e.name} onChange={(v) => edit((d) => { d.expenses[i].name = v; })} />
          <Num bare label={`${e.name || 'Expense'} amount`} pre="£" value={e.amount} onChange={(v) => edit((d) => { d.expenses[i].amount = v; })} />
          <Pick bare label={`${e.name || 'Expense'} how often`} value={e.freq} options={FREQ} onChange={(v) => edit((d) => { d.expenses[i].freq = v; })} />
          <output>{gbp(monthly(e.amount, e.freq))}</output>
          <Remove what={e.name} onClick={() => edit((d) => { d.expenses.splice(i, 1); })} />
        </div>
      ))}
      </div>
      <div className="btns"><button type="button" className="btn quiet" onClick={() => edit((d) => { d.expenses.push({ id: newId(), name: '', amount: 0, freq: 'month', group }); })}>
        Add a {group}
      </button></div>
    </Panel>
  );
}
