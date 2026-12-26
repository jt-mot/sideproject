import { gbp } from '../lib/format';
import { newPerson, statePensionAgeFor, type Person } from '../lib/plan';
import { ISA_LIMIT, PENSION_ALLOWANCE, STUDENT_LOANS, TAX_YEAR } from '../lib/rates';
import { edit } from '../lib/store';
import { takeHome } from '../lib/tax';
import { Num, Pick, Remove, Text, Tick } from '../ui/fields';
import { Hero, Note, Panel } from '../ui/parts';
import type { PageProps } from './types';

const LOANS = Object.fromEntries(Object.entries(STUDENT_LOANS).map(([k, v]) => [k, v.label])) as Record<Person['loan'], string>;

export default function Income({ plan, sum }: PageProps) {
  return (
    <>
      <Hero title={sum.income ? `${gbp(sum.income)} comes in each month` : 'What do you earn?'}>
        <p>After tax, National Insurance, pension and student loan, using {TAX_YEAR} rates.</p>
      </Hero>
      <main className="wrap">
        <Panel title="Household">
          <div className="form">
            <Pick label="Where you live" value={plan.region} options={{ ruk: 'England, Wales or Northern Ireland', scotland: 'Scotland' }}
              onChange={(v) => edit((d) => { d.region = v; })} hint="Scotland has its own Income Tax bands." />
            <Num label="Children you get Child Benefit for" value={plan.children} max={15} onChange={(v) => edit((d) => { d.children = Math.floor(v); })}
              hint={sum.child.full ? `${gbp(sum.child.full)} a year${sum.child.charge ? `, less a tax charge of ${gbp(sum.child.charge)}` : ''}` : undefined} />
            <Num label="Other money in, each month" pre="£" value={plan.otherIncome} onChange={(v) => edit((d) => { d.otherIncome = v; })}
              hint="Maintenance, lodger, benefits. Enter it after any tax." />
          </div>
        </Panel>
        {plan.people.map((p, i) => <PersonForm key={p.id} p={p} i={i} region={plan.region} />)}
        {plan.people.length < 2 && (
          <button type="button" className="btn quiet after" onClick={() => edit((d) => { d.people.push(newPerson('Partner')); })}>Add a partner</button>
        )}
      </main>
    </>
  );
}

function PersonForm({ p, i, region }: { p: Person; i: number; region: 'ruk' | 'scotland' }) {
  const t = takeHome(p, region);
  const next = takeHome({ ...p, bonus: p.bonus + 100 }, region);
  const set = <K extends keyof Person>(k: K, v: Person[K]) => edit((d) => { d.people[i][k] = v; });
  const rows: [string, number][] = [
    ['Pay before anything comes off', t.gross], ['Income Tax', -t.tax], ['National Insurance', -t.ni],
    ...(t.loan ? [['Student loan', -t.loan] as [string, number]] : []), ['Your pension payment', -t.pensionOut],
  ];
  return (
    <Panel title={p.name || 'Person'}>
      <div className="cols">
        <div>
          <div className="form">
            <Text label="Name" value={p.name} onChange={(v) => set('name', v)} />
            <Num label="Age" value={p.age} min={16} max={100} onChange={(v) => edit((d) => {
              const x = d.people[i];
              if (x.statePensionAge === statePensionAgeFor(x.age)) x.statePensionAge = statePensionAgeFor(Math.floor(v));
              x.age = Math.floor(v);
            })} />
            <Pick label="Work" value={p.work} options={{ employed: 'Employed', self: 'Self-employed', none: 'Not working' }} onChange={(v) => set('work', v)} />
            {p.work !== 'none' && <>
              <Num label={p.work === 'self' ? 'Yearly profit' : 'Yearly salary'} pre="£" value={p.salary} onChange={(v) => set('salary', v)} hint="Before tax" />
              <Num label="Yearly bonus or extra" pre="£" value={p.bonus} onChange={(v) => set('bonus', v)} />
              <Num label="You pay into work pension" post="%" value={p.pensionPct} max={100} onChange={(v) => set('pensionPct', v)} />
              {p.work === 'employed' && <>
                <Num label="Employer pays in" post="%" value={p.employerPct} max={100} onChange={(v) => set('employerPct', v)} />
                <Pick label="Pension is worked out on" value={p.pensionBasis} options={{ full: 'Full salary', qualifying: 'Pay from £6,240 to £50,270' }} onChange={(v) => set('pensionBasis', v)}
                  hint="Many basic workplace schemes use the second one." />
                <Pick label="Pension type" value={p.pensionMethod} options={{ sacrifice: 'Salary sacrifice', netpay: 'Taken before tax', relief: 'Taken after tax' }} onChange={(v) => set('pensionMethod', v)}
                  hint="Your payslip or HR team can tell you. If your payslip shows a lower salary, it’s usually salary sacrifice." />
              </>}
              <Pick label="Student loan" value={p.loan} options={LOANS} onChange={(v) => set('loan', v)} />
              <Tick label="Postgraduate loan too" value={p.postgrad} onChange={(v) => set('postgrad', v)} />
            </>}
          </div>
          {i > 0 && <div className="btns"><Remove what={p.name} onClick={() => edit((d) => { d.people.splice(i, 1); })} /> Remove this person</div>}
        </div>
        {t.gross > 0 && <div>
          <div className="scroll"><table>
            <thead><tr><th>Payslip</th><th>Year</th><th>Month</th></tr></thead>
            <tbody>
              {rows.map(([k, v]) => <tr key={k}><td>{k}</td><td>{gbp(v)}</td><td>{gbp(v / 12)}</td></tr>)}
              <tr className="total"><td>What you take home</td><td>{gbp(t.net)}</td><td>{gbp(t.net / 12)}</td></tr>
              <tr><td>Goes into your work pension in total</td><td>{gbp(t.pensionIn)}</td><td>{gbp(t.pensionIn / 12)}</td></tr>
            </tbody>
          </table></div>
          <Note>From your next £100 of pay you’d keep about {gbp(next.net - t.net)} in your pocket, and {gbp(next.pensionIn - t.pensionIn)} would go into your pension.</Note>
          {t.claimable > 1 && <Note>You may be able to claim {gbp(t.claimable)} a year back from HMRC on your pension payments. It isn’t in the figures above.</Note>}
          {t.pensionIn + t.privateIn > PENSION_ALLOWANCE && <Note bad>More than {gbp(PENSION_ALLOWANCE)} a year into pensions can trigger a tax charge. ISAs ({gbp(ISA_LIMIT)} a year) are the usual next step.</Note>}
          {p.pensionMethod === 'sacrifice' && p.work === 'employed' && t.pensionOut > 2000 && (
            <p className="intro">From April 2029, only the first £2,000 a year of salary sacrifice escapes National Insurance, so your take-home may drop a little then.</p>
          )}
        </div>}
      </div>
    </Panel>
  );
}
