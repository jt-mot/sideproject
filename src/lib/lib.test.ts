import { describe, expect, it } from 'vitest';
import { dealCost, payment, runDebts, runMortgage } from './loans';
import { blankPlan, newPerson, readPlan, samplePlan } from './plan';
import { affordableSpend, extraNeeded, runRetirement } from './retire';
import { growPot, monthlyNeeded, monthsToTarget } from './savings';
import { summarise } from './summary';
import { childBenefit, incomeTax, propertyTax, takeHome } from './tax';

const worker = (o: object) => ({ ...newPerson('T'), pensionPct: 0, employerPct: 0, ...o });

describe('tax and take-home', () => {
  it('income tax, England', () => {
    expect(incomeTax(12570, 'ruk')).toBe(0);
    expect(incomeTax(30000, 'ruk')).toBeCloseTo(3486);
    expect(incomeTax(60000, 'ruk')).toBeCloseTo(7540 + 9730 * 0.4);
    expect(incomeTax(110000, 'ruk')).toBeCloseTo(33432); // £5,000 of allowance lost
    expect(incomeTax(150000, 'ruk')).toBeCloseTo(7540 + 87440 * 0.4 + 24860 * 0.45);
  });
  it('income tax, Scotland', () => {
    expect(incomeTax(30000, 'scotland')).toBeCloseTo(3967 * 0.19 + 12989 * 0.2 + 474 * 0.21);
    expect(incomeTax(50000, 'scotland')).toBeCloseTo(753.73 + 2597.8 + 14136 * 0.21 + 6338 * 0.42);
  });
  it('take-home for £30,000 with no extras', () => {
    const t = takeHome(worker({ salary: 30000 }), 'ruk');
    expect(t.ni).toBeCloseTo(1394.4);
    expect(t.net).toBeCloseTo(25119.6);
  });
  it('salary sacrifice, net pay and relief at source', () => {
    const p = { salary: 40000, pensionPct: 5 };
    const ss = takeHome(worker({ ...p, pensionMethod: 'sacrifice' }), 'ruk');
    const np = takeHome(worker({ ...p, pensionMethod: 'netpay' }), 'ruk');
    const rs = takeHome(worker({ ...p, pensionMethod: 'relief' }), 'ruk');
    expect(np.net).toBeCloseTo(rs.net); // same for a basic-rate taxpayer
    expect(ss.net - np.net).toBeCloseTo(160); // 8% NI saved on £2,000
    expect(rs.claimable).toBeCloseTo(0);
    const high = takeHome(worker({ salary: 70000, pensionPct: 5, pensionMethod: 'relief' }), 'ruk');
    expect(high.claimable).toBeCloseTo(3500 * 0.2);
  });
  it('relief at source for Scots: extra 1% at intermediate rate, 22% at higher', () => {
    const t = takeHome(worker({ salary: 60000, pensionPct: 5, pensionMethod: 'relief' }), 'scotland');
    expect(t.claimable).toBeCloseTo(3000 * 0.22);
  });
  it('student loans, self-employment, state pension age', () => {
    expect(takeHome(worker({ salary: 36900, loan: 'plan1' }), 'ruk').loan).toBeCloseTo(900);
    expect(takeHome(worker({ salary: 30000, loan: 'none' }), 'ruk').loan).toBe(0);
    expect(takeHome(worker({ salary: 30000, work: 'self' }), 'ruk').ni).toBeCloseTo(1045.8);
    expect(takeHome(worker({ salary: 30000, age: 70 }), 'ruk').ni).toBe(0);
  });
  it('child benefit charge', () => {
    expect(childBenefit(2, 50000).charge).toBe(0);
    expect(childBenefit(2, 50000).full).toBeCloseTo(2337.4);
    const c = childBenefit(1, 70000);
    expect(c.charge).toBe(Math.floor(c.full / 2));
    expect(childBenefit(1, 90000).charge).toBe(Math.floor(c.full));
  });
  it('property taxes', () => {
    expect(propertyTax(300000, 'england', 'mover')).toBe(5000);
    expect(propertyTax(300000, 'england', 'additional')).toBe(20000);
    expect(propertyTax(400000, 'england', 'first')).toBe(5000);
    expect(propertyTax(510000, 'england', 'first')).toBe(15500);
    expect(propertyTax(300000, 'scotland', 'mover')).toBe(4600);
    expect(propertyTax(300000, 'scotland', 'first')).toBe(4000);
    expect(propertyTax(300000, 'scotland', 'additional')).toBeCloseTo(28600);
    expect(propertyTax(300000, 'wales', 'mover')).toBe(4500);
    expect(propertyTax(300000, 'wales', 'additional')).toBe(9000 + 5950 + 5000);
  });
});

describe('borrowing', () => {
  const m = { ...samplePlan().mortgage, balance: 200000, rate: 5, years: 25, fixMonths: 0 };
  it('standard repayment', () => {
    expect(payment(200000, 5, 300)).toBeCloseTo(1169.18, 1);
    const run = runMortgage(m);
    expect(run.months).toBe(300);
    expect(run.interest).toBeCloseTo(1169.18 * 300 - 200000, -2);
    expect(run.yearly).toHaveLength(26);
    expect(run.yearly[25]).toBe(0);
  });
  it('overpaying clears it sooner and cheaper', () => {
    const a = runMortgage(m);
    const b = runMortgage(m, 200);
    expect(b.months).toBeLessThan(a.months);
    expect(b.interest).toBeLessThan(a.interest);
  });
  it('payment changes when the fix ends, and still clears on time', () => {
    const run = runMortgage({ ...m, fixMonths: 24, laterRate: 7 });
    expect(run.later).toBeGreaterThan(run.first);
    expect(run.yearly[25]).toBe(0);
  });
  it('interest only leaves the balance', () => {
    expect(runMortgage({ ...m, interestOnly: true }).yearly[25]).toBeCloseTo(200000);
  });
  it('deal cost: low rate with fee vs high rate without', () => {
    expect(dealCost(200000, 0, 999, 25, 2).cost).toBe(999);
    expect(dealCost(200000, 5, 0, 25, 2).cost).toBeGreaterThan(18000);
  });
  it('debts: avalanche never costs more; hopeless debts are flagged', () => {
    const debts = [
      { id: '1', name: 'A', balance: 500, apr: 5, payment: 25 },
      { id: '2', name: 'B', balance: 3000, apr: 25, payment: 90 },
    ];
    const a = runDebts(debts, 50, 'avalanche');
    const s = runDebts(debts, 50, 'snowball');
    expect(a.interest).toBeLessThanOrEqual(s.interest);
    expect(s.order[0].name).toBe('A');
    expect(a.stuck).toBe(false);
    expect(runDebts([{ ...debts[1], payment: 10 }], 0, 'avalanche').stuck).toBe(true);
  });
});

describe('savings', () => {
  const pot = { id: '', name: '', kind: 'savings' as const, saved: 0, target: 1200, monthly: 100, rate: 0, emergency: false };
  it('reaches targets', () => {
    expect(monthsToTarget(pot)).toBe(12);
    expect(monthsToTarget({ ...pot, monthly: 0 })).toBeNull();
    expect(monthlyNeeded(pot, 6)).toBeCloseTo(200);
    expect(growPot({ ...pot, saved: 100, monthly: 0, rate: 5 }, 12)[12]).toBeCloseTo(105);
    expect(growPot({ ...pot, kind: 'lisa' }, 1)[1]).toBe(125);
  });
});

describe('retirement', () => {
  const flat = () => {
    const p = blankPlan();
    p.retirement = { spend: 20000, growth: 0, growthAfter: 0, charge: 0, inflation: 0, planTo: 90 };
    p.people = [worker({ age: 60, retireAge: 60, work: 'none', statePensionWeek: 0 })];
    return p;
  };
  it('spends ISAs pound for pound', () => {
    const p = flat();
    p.investments = 100000;
    expect(runRetirement(p).shortAge).toBe(65);
    p.investments = 620000; // 31 years, 60 to 90 inclusive
    expect(runRetirement(p).shortAge).toBeNull();
  });
  it('taxes pension withdrawals with a quarter tax free', () => {
    const p = flat();
    p.people[0].pensionPot = 1000000;
    const expected = (20000 - 2514) / 0.85; // solves g - 20% × (0.75g - 12,570) = 20,000
    const y = runRetirement(p).years;
    expect(y[0].pensions - y[1].pensions).toBeCloseTo(expected, 0);
  });
  it('cannot touch a pension before 57', () => {
    const p = flat();
    Object.assign(p.people[0], { age: 50, retireAge: 50, pensionPot: 1000000 });
    const r = runRetirement(p);
    expect(r.shortAge).toBe(50);
    expect(r.gap).toBe(true);
  });
  it('affordable spend and extra saving agree with the projection', () => {
    const p = samplePlan();
    p.retirement.spend = affordableSpend(p) - 5;
    expect(runRetirement(p).shortAge).toBeNull();
    p.retirement.spend += 3000;
    expect(runRetirement(p).shortAge).not.toBeNull();
    const extra = extraNeeded(p)!;
    expect(extra).toBeGreaterThan(0);
    expect(runRetirement(p, { extraMonthly: extra + 1 }).shortAge).toBeNull();
  });
});

describe('plan data', () => {
  it('household totals add up', () => {
    const s = summarise(samplePlan());
    expect(s.needs + s.wants + s.mortgage + s.debtPay + s.saving + s.left).toBeCloseTo(s.income);
    expect(s.worth).toBeCloseTo(265000 + 62000 + 9500 + 4850 + 6500 - 148000 - 6400);
  });
  it('survives a save and a damaged file', () => {
    const p = samplePlan();
    p.history = [{ id: 'h', date: '2026-12-01', owned: 5, owed: 2 }];
    expect(readPlan(JSON.parse(JSON.stringify(p)))).toEqual(p);
    expect(readPlan('nope')).toBeNull();
    const bad = readPlan({ people: [{ loan: 'zzz', salary: 'x' }], expenses: 'x', mortgage: {} });
    expect(bad).toBeNull();
    const odd = readPlan({ people: [{ loan: 'zzz', salary: null }], expenses: [{}], mortgage: {} })!;
    expect(odd.people[0].loan).toBe('plan1');
    expect(Number.isFinite(summarise(odd).left)).toBe(true);
    const huge = { ...samplePlan(), retirement: { ...samplePlan().retirement, planTo: 1e12 } };
    expect(readPlan(huge)!.retirement.planTo).toBe(110);
  });
});
