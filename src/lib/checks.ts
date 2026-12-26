import { gbp, span } from './format';
import type { Plan } from './plan';
import type { RetireRun } from './retire';
import type { Summary } from './summary';

export interface Check { bad: boolean; title: string; detail: string; tab: string }

/** Plain-English prompts, most urgent first. */
export function checks(plan: Plan, s: Summary, run: RetireRun): Check[] {
  const out: Check[] = [];
  const add = (bad: boolean, title: string, detail: string, tab: string) => out.push({ bad, title, detail, tab });
  const m = plan.mortgage;

  if (s.income > 0 && s.left < -0.5)
    add(true, `You’re planning to spend ${gbp(-s.left)} a month more than comes in`,
      'Trim some wants, or lower what goes into savings, until this reaches zero.', 'budget');
  const dear = plan.debts.filter((d) => d.balance > 0 && d.apr >= 10).sort((a, b) => b.apr - a.apr)[0];
  if (dear)
    add(true, `${dear.name || 'A debt'} charges ${dear.apr}% interest`,
      'That is more than savings are likely to earn, so spare money usually does most good here.', 'debts');
  if (s.cover !== null && s.cover < plan.emergencyMonths)
    add(s.cover < 1, `Your emergency money would last ${s.cover < 0.1 ? 'less than a week' : `about ${s.cover.toFixed(1)} months`}`,
      `You’re aiming for ${plan.emergencyMonths} months of essentials, which is ${gbp(s.essentials * plan.emergencyMonths)}.`, 'savings');
  if (m.has && m.balance > 0 && m.fixMonths > 0 && s.mortgageRun && s.mortgageRun.later > s.mortgageRun.first + 1)
    add(m.fixMonths <= 6, `Your mortgage could rise by ${gbp(s.mortgageRun.later - s.mortgageRun.first)} a month in ${span(m.fixMonths)}`,
      m.fixMonths <= 6 ? 'You can usually line up a new deal up to six months ahead, so start looking now.'
        : `That assumes a new rate of ${m.laterRate}%. Diarise a search six months before your deal ends.`, 'mortgage');
  if (run.shortAge !== null && s.income + s.owned.pensions + s.owned.investments > 0)
    add(true, run.gap ? `There’s a gap at age ${run.shortAge}, before you can open your pension`
      : `Your retirement money runs short at age ${run.shortAge}`,
    run.gap ? 'Most pensions are locked until 57, so an earlier retirement needs ISAs or other savings to bridge the years between.'
      : 'Paying in more, retiring a little later or spending less would each help.', 'retirement');
  plan.people.forEach((p, i) => {
    const t = s.pay[i];
    if (p.work === 'employed' && p.salary > 10000 && p.pensionPct + p.employerPct < 8)
      add(false, `${p.name || 'Someone'}: less than 8% is going into the pension`,
        'The legal minimum for most workplace pensions is 8% in total, with at least 3% from the employer. Check a payslip.', 'income');
    if (t.adjusted > 100000 && t.adjusted < 125140)
      add(false, `${p.name || 'Someone'} is losing some tax-free allowance`,
        'Between £100,000 and £125,140, every extra £2 earned removes £1 of allowance. Paying more into a pension can win it back.', 'income');
    if (t.claimable > 1)
      add(false, `${p.name || 'Someone'} may be able to claim ${gbp(t.claimable)} a year back from HMRC`,
        'Their pension type only adds basic-rate relief automatically. The rest has to be claimed.', 'income');
  });
  if (s.child.charge > 0)
    add(false, `Child Benefit tax charge: ${gbp(s.child.charge)} a year`,
      'It applies when either partner has income over £60,000. Pension payments lower the income that counts.', 'income');
  if (m.has && m.balance > 0 && plan.people[0].age + (s.mortgageRun?.months ?? 0) / 12 > plan.people[0].retireAge)
    add(false, 'Your mortgage runs past your retirement date',
      'The retirement page assumes housing is paid off. Overpay, or add the payments to your retirement spending.', 'mortgage');
  if (s.income > 0 && s.left > 50)
    add(false, `${gbp(s.left)} a month has no job yet`, 'Send it to a savings goal, a debt or your pension so it isn’t spent by accident.', 'savings');
  return out.sort((a, b) => Number(b.bad) - Number(a.bad));
}
