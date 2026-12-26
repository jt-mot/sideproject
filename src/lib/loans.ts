import type { Debt, Plan } from './plan';

export function payment(balance: number, ratePct: number, months: number): number {
  if (balance <= 0 || months <= 0) return 0;
  const r = ratePct / 1200;
  return r === 0 ? balance / months : (balance * r) / (1 - (1 + r) ** -months);
}

export interface MortgageRun {
  first: number;
  later: number;
  months: number;
  interest: number;
  /** Balance at the end of each year, starting with today. */
  yearly: number[];
  /** Balance after each month, starting with today. */
  monthly: number[];
}

/** Runs the mortgage month by month: today's rate until the fix ends, then the later rate. */
export function runMortgage(m: Plan['mortgage'], overpay = 0): MortgageRun {
  const n = Math.round(m.years * 12);
  const fix = m.fixMonths > 0 ? m.fixMonths : 0;
  const rateAt = (i: number) => (i < fix || fix === 0 ? m.rate : m.laterRate);
  let base = m.balance; // balance if you never overpaid: sets the regular payment
  let bal = m.balance;
  let interest = 0;
  let months = 0;
  let first = 0;
  let later = 0;
  let pay = 0;
  const monthly = [bal];
  for (let i = 0; i < n; i++) {
    const r = rateAt(i) / 1200;
    if (i === 0 || i === fix) {
      pay = m.interestOnly ? base * r : payment(base, rateAt(i), n - i);
      if (i === 0) first = pay;
      later = pay;
    }
    base = Math.max(0, base + base * r - pay);
    if (bal > 0) {
      const int = bal * r;
      interest += int;
      bal = Math.max(0, bal + int - pay - overpay);
      if (bal < 0.01) bal = 0;
      months = i + 1;
    }
    monthly.push(bal);
  }
  const yearly = Array.from({ length: Math.ceil(n / 12) + 1 }, (_, y) => monthly[Math.min(y * 12, n)]);
  return { first, later, months, interest, yearly, monthly };
}

/** True cost of a mortgage deal over its fixed period: payments and fee, less the debt you cleared. */
export function dealCost(balance: number, rate: number, fee: number, termYears: number, dealYears: number) {
  const n = Math.round(termYears * 12);
  const pay = payment(balance, rate, n);
  let bal = balance;
  let interest = 0;
  for (let i = 0; i < Math.min(dealYears * 12, n); i++) {
    const int = (bal * rate) / 1200;
    interest += int;
    bal += int - pay;
  }
  return { pay, cost: interest + fee };
}

export interface DebtRun { months: number; interest: number; order: { name: string; month: number }[]; balances: number[]; stuck: boolean }

/** Pays every debt its usual amount, then puts all spare money on one debt at a time. */
export function runDebts(debts: Debt[], extra: number, strategy: Plan['strategy']): DebtRun {
  const live = debts.filter((d) => d.balance > 0).map((d) => ({ ...d }));
  const budget = live.reduce((s, d) => s + d.payment, 0) + extra;
  const total = () => live.reduce((s, d) => s + d.balance, 0);
  const order: DebtRun['order'] = [];
  const balances = [total()];
  let interest = 0;
  let months = 0;
  while (total() > 0.005 && months < 600) {
    months++;
    for (const d of live) {
      const int = (d.balance * ((1 + d.apr / 100) ** (1 / 12) - 1));
      interest += int;
      d.balance += int;
    }
    let left = budget;
    for (const d of live) {
      const pay = Math.min(d.payment, d.balance, left);
      d.balance -= pay;
      left -= pay;
    }
    const queue = live.filter((d) => d.balance > 0)
      .sort((a, b) => (strategy === 'avalanche' ? b.apr - a.apr : a.balance - b.balance));
    for (const d of queue) {
      const pay = Math.min(left, d.balance);
      d.balance -= pay;
      left -= pay;
    }
    for (const d of live)
      if (d.balance <= 0.005 && !order.some((o) => o.name === d.name)) {
        d.balance = 0;
        order.push({ name: d.name, month: months });
      }
    balances.push(total());
    if (months > 12 && balances[months] >= balances[months - 12]) return { months, interest, order, balances, stuck: true };
  }
  return { months, interest, order, balances, stuck: total() > 0.005 };
}
