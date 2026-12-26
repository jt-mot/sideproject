import { runMortgage } from './loans';
import type { Freq, Plan } from './plan';
import { childBenefit, sumPrivate, takeHome } from './tax';

const PER_MONTH: Record<Freq, number> = { week: 52 / 12, month: 1, quarter: 1 / 3, year: 1 / 12 };
export const monthly = (amount: number, freq: Freq) => amount * PER_MONTH[freq];
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** The figures several pages share, worked out once. All money in and out is monthly. */
export function summarise(plan: Plan) {
  const pay = plan.people.map((p) => takeHome(p, plan.region));
  const child = childBenefit(plan.children, Math.max(...pay.map((t) => t.adjusted)));
  const income = sum(pay.map((t) => t.net)) / 12 + (child.full - child.charge) / 12 + plan.otherIncome;

  const group = (g: 'need' | 'want') =>
    sum(plan.expenses.filter((e) => e.group === g).map((e) => monthly(e.amount, e.freq)));
  const mortgageRun = plan.mortgage.has ? runMortgage(plan.mortgage, plan.mortgage.overpay) : null;
  const mortgage = mortgageRun && plan.mortgage.balance > 0 ? mortgageRun.first + plan.mortgage.overpay : 0;
  const owing = plan.debts.filter((d) => d.balance > 0);
  const debtPay = owing.length ? sum(owing.map((d) => d.payment)) + plan.debtExtra : 0;
  const needs = group('need');
  const wants = group('want');
  const saving = sum(plan.pots.map((p) => p.monthly)) + sum(plan.holdings.map((h) => h.monthly)) + sum(plan.people.map(sumPrivate));
  const left = income - needs - wants - mortgage - debtPay - saving;

  const essentials = needs + (mortgageRun && plan.mortgage.balance > 0 ? mortgageRun.first : 0) + sum(owing.map((d) => d.payment));
  const emergency = sum(plan.pots.filter((p) => p.emergency).map((p) => p.saved));

  const owned = {
    home: plan.mortgage.has ? plan.mortgage.homeValue : 0,
    pensions: sum(plan.people.map((p) => sum(p.pensions.map((x) => x.pot)))),
    investments: sum(plan.holdings.map((h) => h.value)),
    savings: sum(plan.pots.map((p) => p.saved)),
    other: sum(plan.others.map((o) => o.value)),
  };
  const owed = {
    mortgage: plan.mortgage.has ? plan.mortgage.balance : 0,
    debts: sum(plan.debts.map((d) => d.balance)),
  };
  const totalOwned = sum(Object.values(owned));
  const totalOwed = sum(Object.values(owed));
  return {
    pay, child, income, needs, wants, mortgage, debtPay, saving, left, essentials, emergency, mortgageRun,
    cover: essentials > 0 ? emergency / essentials : null,
    owned, owed, totalOwned, totalOwed, worth: totalOwned - totalOwed,
  };
}
export type Summary = ReturnType<typeof summarise>;
