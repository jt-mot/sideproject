import { STATE_PENSION_WEEK, STUDENT_LOANS } from './rates';

export type Freq = 'week' | 'month' | 'quarter' | 'year';
export type PotKind = 'savings' | 'cashISA' | 'lisa';

export interface Person {
  id: string;
  name: string;
  age: number;
  work: 'employed' | 'self' | 'none';
  salary: number;
  bonus: number;
  pensionPct: number;
  employerPct: number;
  pensionBasis: 'full' | 'qualifying';
  pensionMethod: 'sacrifice' | 'netpay' | 'relief';
  loan: keyof typeof STUDENT_LOANS;
  postgrad: boolean;
  pensionPot: number;
  retireAge: number;
  statePensionWeek: number;
  statePensionAge: number;
  dbPension: number;
  dbAge: number;
}
export interface Expense { id: string; name: string; amount: number; freq: Freq; group: 'need' | 'want' }
export interface Pot {
  id: string; name: string; kind: PotKind; saved: number; target: number; monthly: number; rate: number; emergency: boolean;
}
export interface Debt { id: string; name: string; balance: number; apr: number; payment: number }
export interface Other { id: string; name: string; value: number }
export interface Snapshot { id: string; date: string; owned: number; owed: number }

export interface Plan {
  sample: boolean;
  region: 'ruk' | 'scotland';
  people: Person[];
  children: number;
  otherIncome: number;
  expenses: Expense[];
  pots: Pot[];
  emergencyMonths: number;
  debts: Debt[];
  debtExtra: number;
  strategy: 'avalanche' | 'snowball';
  mortgage: {
    has: boolean; homeValue: number; balance: number; rate: number; years: number;
    interestOnly: boolean; fixMonths: number; laterRate: number; overpay: number;
  };
  compare: { rateA: number; feeA: number; rateB: number; feeB: number; years: number };
  buying: {
    price: number; deposit: number; nation: 'england' | 'scotland' | 'wales';
    buyer: 'first' | 'mover' | 'additional'; rate: number; years: number; costs: number;
  };
  investments: number;
  investMonthly: number;
  retirement: { spend: number; growth: number; growthAfter: number; charge: number; inflation: number; planTo: number };
  others: Other[];
  history: Snapshot[];
}

export const newId = () => Math.random().toString(36).slice(2, 10);

/** Under current law: 66, rising to 67 by 2028 and to 68 between 2044 and 2046. */
export const statePensionAgeFor = (age: number) => (age >= 66 ? 66 : age >= 50 ? 67 : 68);

export const newPerson = (name: string): Person => ({
  id: newId(), name, age: 35, work: 'employed', salary: 0, bonus: 0, pensionPct: 5, employerPct: 3,
  pensionBasis: 'full', pensionMethod: 'sacrifice', loan: 'none', postgrad: false, pensionPot: 0,
  retireAge: 67, statePensionWeek: STATE_PENSION_WEEK, statePensionAge: 68, dbPension: 0, dbAge: 65,
});

const common = {
  emergencyMonths: 3,
  strategy: 'avalanche' as const,
  compare: { rateA: 4.9, feeA: 999, rateB: 5.2, feeB: 0, years: 2 },
  retirement: { spend: 32700, growth: 5, growthAfter: 4, charge: 0.5, inflation: 2.5, planTo: 95 },
};

export const samplePlan = (): Plan => ({
  ...common,
  sample: true,
  region: 'ruk',
  people: [{ ...newPerson('You'), age: 38, salary: 48000, pensionPct: 6, employerPct: 5, pensionPot: 62000, loan: 'plan1' }],
  children: 0,
  otherIncome: 0,
  expenses: [
    { id: 'e1', name: 'Council tax', amount: 178, freq: 'month', group: 'need' },
    { id: 'e2', name: 'Gas and electricity', amount: 145, freq: 'month', group: 'need' },
    { id: 'e3', name: 'Water', amount: 48, freq: 'month', group: 'need' },
    { id: 'e4', name: 'Broadband and mobile', amount: 52, freq: 'month', group: 'need' },
    { id: 'e5', name: 'Food shop', amount: 80, freq: 'week', group: 'need' },
    { id: 'e6', name: 'Car insurance, tax and MOT', amount: 840, freq: 'year', group: 'need' },
    { id: 'e7', name: 'Fuel and travel', amount: 120, freq: 'month', group: 'need' },
    { id: 'e8', name: 'Home insurance', amount: 230, freq: 'year', group: 'need' },
    { id: 'e9', name: 'Eating out and fun', amount: 160, freq: 'month', group: 'want' },
    { id: 'e10', name: 'Subscriptions and TV licence', amount: 38, freq: 'month', group: 'want' },
    { id: 'e11', name: 'Clothes and gifts', amount: 60, freq: 'month', group: 'want' },
  ],
  pots: [
    { id: 'p1', name: 'Rainy day', kind: 'savings', saved: 4200, target: 8000, monthly: 100, rate: 4, emergency: true },
    { id: 'p2', name: 'Summer holiday', kind: 'savings', saved: 650, target: 2000, monthly: 90, rate: 3.5, emergency: false },
  ],
  debts: [
    { id: 'd1', name: 'Credit card', balance: 1800, apr: 24.9, payment: 90 },
    { id: 'd2', name: 'Car loan', balance: 4600, apr: 7.4, payment: 165 },
  ],
  debtExtra: 25,
  mortgage: {
    has: true, homeValue: 265000, balance: 148000, rate: 4.6, years: 26, interestOnly: false,
    fixMonths: 20, laterRate: 5.9, overpay: 0,
  },
  buying: { price: 300000, deposit: 45000, nation: 'england', buyer: 'mover', rate: 5.9, years: 30, costs: 3500 },
  investments: 9500,
  investMonthly: 100,
  others: [{ id: 'o1', name: 'Car', value: 6500 }],
  history: [],
});

export const blankPlan = (): Plan => ({
  ...samplePlan(),
  sample: false,
  people: [newPerson('You')],
  expenses: samplePlan().expenses.map((e) => ({ ...e, amount: 0 })),
  pots: [{ id: 'p1', name: 'Rainy day', kind: 'savings', saved: 0, target: 0, monthly: 0, rate: 4, emergency: true }],
  debts: [],
  debtExtra: 0,
  mortgage: { ...samplePlan().mortgage, has: false, homeValue: 0, balance: 0, years: 25, fixMonths: 0 },
  investments: 0,
  investMonthly: 0,
  others: [],
});

const ENUMS: Record<string, readonly string[]> = {
  work: ['employed', 'self', 'none'],
  pensionBasis: ['full', 'qualifying'],
  pensionMethod: ['sacrifice', 'netpay', 'relief'],
  loan: Object.keys(STUDENT_LOANS),
  freq: ['week', 'month', 'quarter', 'year'],
  group: ['need', 'want'],
  kind: ['savings', 'cashISA', 'lisa'],
  strategy: ['avalanche', 'snowball'],
  region: ['ruk', 'scotland'],
  nation: ['england', 'scotland', 'wales'],
  buyer: ['first', 'mover', 'additional'],
};

const AGE = [16, 110];
const LIMITS: Record<string, number[]> = {
  age: AGE, retireAge: AGE, statePensionAge: AGE, dbAge: AGE, planTo: AGE,
  years: [1, 40], fixMonths: [0, 480], children: [0, 15], pensionPct: [0, 100], employerPct: [0, 100],
  rate: [0, 30], laterRate: [0, 30], rateA: [0, 30], rateB: [0, 30], apr: [0, 2000],
  growth: [0, 15], growthAfter: [0, 15], charge: [0, 5], inflation: [0, 15],
};

const SNAPSHOT: Snapshot = { id: '', date: '2026-01-01', owned: 0, owed: 0 };

/** Fit saved or imported data to the current shape, so an old or damaged file can never break the page. */
function conform(shape: unknown, value: unknown, key = ''): unknown {
  if (Array.isArray(shape)) {
    const item = key === 'history' ? SNAPSHOT : shape[0];
    return Array.isArray(value) ? value.slice(0, 500).map((v) => conform(item, v)) : shape;
  }
  if (typeof shape === 'object' && shape !== null) {
    const v = (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>;
    return Object.fromEntries(Object.entries(shape).map(([k, s]) => [k, conform(s, v[k], k)]));
  }
  if (typeof shape === 'number') {
    if (typeof value !== 'number' || !Number.isFinite(value)) return shape;
    const [min, max] = LIMITS[key] ?? [0, 1e9];
    return Math.min(max, Math.max(min, value));
  }
  if (typeof value !== typeof shape) return key === 'id' ? newId() : shape;
  if (ENUMS[key] && !ENUMS[key].includes(value as string)) return shape;
  if (key === 'date' && Number.isNaN(Date.parse(value as string))) return shape;
  return value;
}

export function readPlan(value: unknown): Plan | null {
  if (typeof value !== 'object' || value === null) return null;
  const v = value as Record<string, unknown>;
  if (!Array.isArray(v.people) || !Array.isArray(v.expenses) || !v.mortgage) return null;
  const plan = conform(samplePlan(), value) as Plan;
  if (plan.people.length === 0) plan.people = [newPerson('You')];
  plan.people = plan.people.slice(0, 2);
  return plan;
}
