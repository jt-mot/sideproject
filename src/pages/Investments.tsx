import { gbp } from '../lib/format';
import { capitalGains, dividendTax, gainOf, taxable, taxFreeSale, vctStatus } from '../lib/invest';
import { newHolding, type Asset, type Holding } from '../lib/plan';
import { CGT } from '../lib/rates';
import { edit } from '../lib/store';
import { Day, Num, Pick, Remove, Text, Tick } from '../ui/fields';
import { Bars, Figs, Hero, Note, Panel } from '../ui/parts';
import type { PageProps } from './types';

const ASSETS: Record<Asset, string> = {
  isa: 'Stocks and shares ISA', fund: 'Shares or funds, not in an ISA', crypto: 'Bitcoin or other crypto', vct: 'VCT', other: 'Something else',
};

export default function Investments({ plan, sum }: PageProps) {
  const all = plan.holdings;
  const total = sum.owned.investments;
  const add = (xs: Holding[], f: (h: Holding) => number) => xs.reduce((s, h) => s + f(h), 0);
  const gain = add(all, gainOf);
  const costKnown = all.every((h) => h.value === 0 || h.paid > 0);
  const outside = all.filter((h) => taxable(h.asset));
  const income = sum.pay[0].adjusted;
  const sale = capitalGains(add(outside, gainOf), plan.gainsUsed, income);
  const dividends = add(outside, (h) => h.income);
  const divTax = dividendTax(dividends, income);
  const kinds = (Object.keys(ASSETS) as Asset[]).map((a) => ({ a, value: add(all.filter((h) => h.asset === a), (h) => h.value) })).filter((k) => k.value > 0);
  const crypto = kinds.find((k) => k.a === 'crypto')?.value ?? 0;
  const sellable = outside.filter((h) => h.value > 0);
  return (
    <>
      <Hero title={total > 0 ? `${gbp(total)} invested` : 'Add your investments'}>
        <p>{total > 0 && costKnown ? `${gain >= 0 ? 'Up' : 'Down'} ${gbp(Math.abs(gain))} on what you paid. ` : ''}Pensions are on the retirement page.</p>
      </Hero>
      <main className="wrap"><div className="cols even">
        <Panel title="What you hold" intro="Type in the latest values yourself, as prices don’t update on their own.">
          {all.map((h, i) => <HoldingForm key={h.id} h={h} i={i} />)}
          <div className="btns"><button type="button" className="btn quiet" onClick={() => edit((d) => { d.holdings.push(newHolding('New investment', 'fund')); })}>Add an investment</button></div>
        </Panel>
        <div>
          {total > 0 && <Panel title="Where it’s invested">
            <Bars max={total} rows={kinds.map((k) => ({ label: ASSETS[k.a], value: k.value, note: `${Math.round((k.value / total) * 100)}% of your investments` }))} />
            {crypto / total > 0.2 && <Note>Crypto is {Math.round((crypto / total) * 100)}% of your investments. Its price can swing sharply, so think about how you’d feel if it halved.</Note>}
          </Panel>}
          <Panel title="Tax if you sell" intro={`Only for things held outside ISAs and VCTs, such as Bitcoin. The first ${gbp(CGT.exempt)} of gains each tax year is tax free, then it’s 18% or 24% depending on your income.`}>
            <div className="form"><Num label="Gains you’ve already made this tax year" pre="£" value={plan.gainsUsed} onChange={(v) => edit((d) => { d.gainsUsed = v; })} hint="Since 6 April" /></div>
            {sellable.length > 0 && <>
              <Figs items={[
                { label: 'If you sold it all now', value: gbp(sale.tax), note: 'estimated tax' },
                { label: 'Tax-free gains left', value: gbp(sale.free), note: 'until 5 April' },
              ]} />
              <div className="scroll"><table>
                <thead><tr><th>Holding</th><th>Gain</th><th>Sell before tax starts</th></tr></thead>
                <tbody>{sellable.map((h) => <tr key={h.id}><td>{h.name}</td><td>{h.paid > 0 ? gbp(gainOf(h)) : 'Not known'}</td><td>{h.paid > 0 ? gbp(taxFreeSale(h, plan.gainsUsed)) : 'Not known'}</td></tr>)}</tbody>
              </table></div>
              <p className="intro" style={{ marginTop: 14 }}>The last column assumes that’s the only thing you sell. It treats everything as yours and not a partner’s.</p>
            </>}
            {sellable.some((h) => h.paid === 0) && <Note bad>Fill in what you paid for {sellable.filter((h) => h.paid === 0).map((h) => h.name || 'each holding').join(', ')}, or the tax estimate will be too low.</Note>}
            <Note>Swapping one cryptocurrency for another, or spending it, counts as selling. Keep a record of dates and prices.</Note>
          </Panel>
          {dividends > 0 && <Panel title="Tax on dividends">
            <p>About {gbp(divTax)} a year on {gbp(dividends)} of dividends from holdings outside ISAs and VCTs. The first £500 is tax free.</p>
          </Panel>}
          <Panel title="How VCTs differ">
            <p>Dividends and gains on VCT shares are normally tax free. New shares bought from 6 April 2026 give 20% Income Tax relief, down from 30% before that.</p>
            <p>You have to keep them for five years, or repay the relief. They back small companies, so they’re high risk and can be hard to sell at full value.</p>
          </Panel>
        </div>
      </div></main>
    </>
  );
}

function HoldingForm({ h, i }: { h: Holding; i: number }) {
  const set = <K extends keyof Holding>(k: K, v: Holding[K]) => edit((d) => { d.holdings[i][k] = v; });
  const vct = h.asset === 'vct' && h.reliefClaimed ? vctStatus(h) : null;
  const gain = gainOf(h);
  return (
    <div className="item">
      <header><h3>{h.name || 'Unnamed investment'}</h3><Remove what={h.name} onClick={() => edit((d) => { d.holdings.splice(i, 1); })} /></header>
      {h.value > 0 && h.paid > 0 && <p>{gain >= 0 ? 'Up' : 'Down'} {gbp(Math.abs(gain))} ({Math.round((Math.abs(gain) / h.paid) * 100)}%)</p>}
      <div className="form">
        <Text label="Name" value={h.name} onChange={(v) => set('name', v)} />
        <Pick label="Kind" value={h.asset} options={ASSETS} onChange={(v) => edit((d) => {
          const x = d.holdings[i];
          x.asset = v;
          x.retire = v !== 'crypto';
          x.reliefClaimed = v === 'vct';
        })} />
        <Num label="Worth now" pre="£" value={h.value} onChange={(v) => set('value', v)} />
        <Num label="What you paid in total" pre="£" value={h.paid} onChange={(v) => set('paid', v)} hint={taxable(h.asset) ? 'Needed to work out tax' : h.asset === 'vct' ? 'Before any tax relief' : undefined} />
        <Num label="You add monthly" pre="£" value={h.monthly} onChange={(v) => set('monthly', v)} />
        {(h.asset === 'vct' || h.asset === 'fund') && <Num label="Dividends a year" pre="£" value={h.income} onChange={(v) => set('income', v)} hint="Not added to your monthly income" />}
        {h.asset === 'vct' && <Day label="Date you bought" value={h.bought} onChange={(v) => set('bought', v)} hint="Bought more than once? Add a line for each." />}
      </div>
      {h.asset === 'vct' && <Tick label="I claimed Income Tax relief on these" value={h.reliefClaimed} onChange={(v) => set('reliefClaimed', v)} />}
      <Tick label="Count towards retirement" value={h.retire} onChange={(v) => set('retire', v)} />
      {vct && h.paid > 0 && (vct.safe ? <Note>You’ve held these for five years, so selling won’t mean repaying the relief.</Note>
        : <Note bad>Selling before {vct.until.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} could mean repaying up to about {gbp(vct.atRisk)} of tax relief.</Note>)}
    </div>
  );
}
