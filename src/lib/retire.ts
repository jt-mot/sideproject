import type { Plan } from './plan';
import { MIN_PENSION_AGE, PERSONAL_ALLOWANCE, TAX_FREE_LUMP_CAP } from './rates';
import { incomeTax, takeHome } from './tax';

export interface RetireYear {
  age: number;
  pensions: number;
  isas: number;
  total: number;
  /** Yearly spending money after tax, by where it comes from. */
  state: number;
  fromPots: number;
  short: number;
}
export interface RetireRun {
  years: RetireYear[];
  potAtRetirement: number;
  /** Your age in the first year the money falls short, or null if it lasts. */
  shortAge: number | null;
  /** True when pension money exists but cannot be touched yet. */
  gap: boolean;
}

export interface RetireOptions { spend?: number; growthShift?: number; extraMonthly?: number }

/**
 * Year-by-year projection. Everything is in today's money: growth is taken after inflation and charges,
 * and tax bands, contributions and the State Pension are assumed to keep pace with prices.
 * Workplace and personal pensions: a quarter of each withdrawal is tax free (up to the lifetime cap).
 */
export function runRetirement(plan: Plan, opts: RetireOptions = {}): RetireRun {
  const { retirement: r, region } = plan;
  const real = (g: number) => (1 + (g + (opts.growthShift ?? 0) - r.charge) / 100) / (1 + r.inflation / 100);
  const spend = opts.spend ?? r.spend;
  const you = plan.people[0];
  const ppl = plan.people.map((p) => {
    const t = takeHome(p, region);
    return { p, pot: p.pensionPot, paidIn: t.pensionIn, net: t.net, lump: TAX_FREE_LUMP_CAP };
  });
  let isas = plan.investments;
  const years: RetireYear[] = [];
  let potAtRetirement = 0;
  let shortAge: number | null = null;
  let gap = false;
  const last = Math.max(r.planTo, you.age);

  for (let t = 0; you.age + t <= last; t++) {
    const retired = you.age + t >= you.retireAge;
    const pots = ppl.reduce((s, x) => s + x.pot, 0);
    if (you.age + t === Math.max(you.retireAge, you.age)) potAtRetirement = pots + isas;
    const row: RetireYear = { age: you.age + t, pensions: pots, isas, total: pots + isas, state: 0, fromPots: 0, short: 0 };

    if (retired) {
      const ages = ppl.map((x) => x.p.age + t);
      const working = ppl.map((x, i) => ages[i] < x.p.retireAge && x.p.work !== 'none');
      const guaranteed = ppl.map((x, i) =>
        (ages[i] >= x.p.statePensionAge ? x.p.statePensionWeek * 52 : 0) + (ages[i] >= x.p.dbAge ? x.p.dbPension : 0));
      // Someone still working brings in their take-home pay.
      const gross = ppl.map((x, i) => (working[i] ? takeHome(x.p, region).adjusted : 0) + guaranteed[i]);
      const base = ppl.map((x, i) => (working[i] ? x.net + guaranteed[i]
        - (incomeTax(gross[i], region) - incomeTax(gross[i] - guaranteed[i], region)) : guaranteed[i] - incomeTax(guaranteed[i], region)));
      row.state = base.reduce((a, b) => a + b, 0);
      let need = Math.max(0, spend - row.state);
      const taken = ppl.map(() => 0);
      const freeUsed = ppl.map(() => 0);

      const draw = (i: number, amount: number) => {
        const free = Math.min(amount * 0.25, ppl[i].lump);
        ppl[i].lump -= free;
        freeUsed[i] += free;
        taken[i] += amount;
        ppl[i].pot -= amount;
      };
      const netOf = (i: number, amount: number) => {
        const free = Math.min(amount * 0.25, ppl[i].lump);
        const already = gross[i] + taken[i] - freeUsed[i];
        return amount - (incomeTax(already + amount - free, region) - incomeTax(already, region));
      };
      const drawNet = (i: number, limit: number) => {
        const max = Math.min(limit, ppl[i].pot);
        if (max <= 0 || need <= 0) return;
        let hi = max;
        if (netOf(i, max) > need) {
          let lo = 0;
          for (let k = 0; k < 40; k++) {
            const mid = (lo + hi) / 2;
            if (netOf(i, mid) >= need) hi = mid;
            else lo = mid;
          }
        }
        const got = netOf(i, hi);
        draw(i, hi);
        need -= got;
      };
      const open = ages.map((a, i) => !working[i] && a >= MIN_PENSION_AGE);
      // 1. Pension money that falls inside the tax-free allowance, 2. ISAs, 3. the rest of the pensions.
      ppl.forEach((_, i) => open[i] && drawNet(i, Math.max(0, PERSONAL_ALLOWANCE - gross[i]) / 0.75));
      const isa = Math.min(isas, need);
      isas -= isa;
      need -= isa;
      ppl.forEach((_, i) => open[i] && drawNet(i, Infinity));

      row.short = need < 1 ? 0 : need;
      row.fromPots = Math.max(0, spend - row.state) - row.short;
      if (row.short > 0 && shortAge === null) {
        shortAge = row.age;
        gap = ppl.some((x, i) => !open[i] && x.pot > 1);
      }
    }
    years.push(row);

    const g = real(retired ? r.growthAfter : r.growth);
    ppl.forEach((x) => {
      const paying = x.p.age + t < x.p.retireAge;
      x.pot = x.pot * g + (paying ? x.paidIn : 0);
    });
    isas = isas * g + (retired ? 0 : (plan.investMonthly + (opts.extraMonthly ?? 0)) * 12);
  }
  return { years, potAtRetirement, shortAge, gap };
}

function search(ok: (x: number) => boolean, max: number): number {
  let lo = 0;
  let hi = max;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (ok(mid)) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** The most you could spend each year, after tax, without running out. */
export const affordableSpend = (plan: Plan) =>
  search((spend) => runRetirement(plan, { spend }).shortAge === null, 300000);

/** Extra to invest each month from now to close the gap, or null if saving alone will not do it. */
export function extraNeeded(plan: Plan): number | null {
  const works = (extraMonthly: number) => runRetirement(plan, { extraMonthly }).shortAge === null;
  if (works(0)) return 0;
  if (plan.people[0].age >= plan.people[0].retireAge || !works(20000)) return null;
  return search((x) => !works(x), 20000);
}
