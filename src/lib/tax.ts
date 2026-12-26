import type { Person, Plan } from './plan';
import {
  CHILD_BENEFIT, FTB_ENGLAND, FTB_SCOTLAND_NIL, INCOME_TAX, NI, PERSONAL_ALLOWANCE, POSTGRAD,
  PROPERTY_TAX, QUALIFYING, STUDENT_LOANS, TAPER_START, type Bands,
} from './rates';

export function bandTax(amount: number, bands: Bands): number {
  let tax = 0;
  let from = 0;
  for (const [to, rate] of bands) {
    if (amount <= from) break;
    tax += (Math.min(amount, to) - from) * rate;
    from = to;
  }
  return tax;
}

export const allowance = (income: number) =>
  Math.max(0, PERSONAL_ALLOWANCE - Math.max(0, income - TAPER_START) / 2);

/**
 * Income tax on non-savings income. `gross relief` is a pension payment made from
 * already-taxed pay: it widens the bands above basic rate and lowers adjusted income.
 */
export function incomeTax(income: number, region: Plan['region'], grossRelief = 0): number {
  const taxable = Math.max(0, income - allowance(income - grossRelief));
  const bands = INCOME_TAX[region].map(([to, rate]): [number, number] =>
    rate >= 0.2 ? [to + grossRelief, rate] : [to, rate]);
  return bandTax(taxable, bands);
}

export interface TakeHome {
  gross: number;
  tax: number;
  ni: number;
  loan: number;
  /** What the pension costs you before any tax saving. */
  pensionOut: number;
  /** Everything that lands in the pension, including employer and tax relief. */
  pensionIn: number;
  employer: number;
  /** Extra relief that must be claimed from HMRC rather than arriving automatically. */
  claimable: number;
  adjusted: number;
  net: number;
}

export function takeHome(p: Person, region: Plan['region']): TakeHome {
  const gross = p.work === 'none' ? 0 : p.salary + p.bonus;
  const self = p.work === 'self';
  const base = self || p.pensionBasis === 'full'
    ? gross
    : Math.max(0, Math.min(gross, QUALIFYING.upper) - QUALIFYING.lower);
  const own = Math.min((base * p.pensionPct) / 100, gross);
  const employer = self ? 0 : (base * p.employerPct) / 100;
  const method = self ? 'relief' : p.pensionMethod;

  const niPay = method === 'sacrifice' ? gross - own : gross;
  const taxPay = method === 'relief' ? gross : gross - own;
  const relief = method === 'relief' ? own : 0;
  const tax = incomeTax(taxPay, region);
  const claimable = Math.max(0, tax - incomeTax(taxPay, region, relief));

  const main = self ? NI.selfEmployedMain : NI.main;
  const ni = p.age >= p.statePensionAge ? 0
    : bandTax(niPay, [[NI.lower, 0], [NI.upper, main], [Infinity, NI.top]]);
  const plan = STUDENT_LOANS[p.loan];
  const loan = Math.max(0, niPay - plan.threshold) * plan.rate
    + (p.postgrad ? Math.max(0, niPay - POSTGRAD.threshold) * POSTGRAD.rate : 0);
  const pensionOut = method === 'relief' ? own * 0.8 : own;

  return {
    gross, tax, ni, loan: Number.isFinite(loan) ? loan : 0, pensionOut, employer, claimable,
    pensionIn: own + employer, adjusted: taxPay - relief,
    net: gross - tax - ni - (Number.isFinite(loan) ? loan : 0) - pensionOut,
  };
}

/** Yearly Child Benefit after the High Income Child Benefit Charge. */
export function childBenefit(children: number, highestIncome: number) {
  if (children < 1) return { full: 0, charge: 0 };
  const full = 52 * (CHILD_BENEFIT.first + (children - 1) * CHILD_BENEFIT.other);
  const pct = Math.min(100, Math.max(0, Math.floor((highestIncome - CHILD_BENEFIT.chargeFrom) / 200)));
  return { full, charge: Math.floor((full * pct) / 100) };
}

export function propertyTax(price: number, nation: Plan['buying']['nation'], buyer: Plan['buying']['buyer']): number {
  const t = PROPERTY_TAX[nation];
  if (buyer === 'additional') return price < 40000 ? 0 : bandTax(price, t.additional);
  if (buyer === 'first' && nation === 'england' && price <= FTB_ENGLAND.max)
    return bandTax(price, [[FTB_ENGLAND.nil, 0], [Infinity, FTB_ENGLAND.rate]]);
  if (buyer === 'first' && nation === 'scotland')
    return bandTax(price, [[FTB_SCOTLAND_NIL, 0], ...t.standard.slice(1)]);
  return bandTax(price, t.standard);
}
