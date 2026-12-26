/**
 * Every UK rate and allowance the dashboard uses, in one place.
 * Tax year 6 April 2026 to 5 April 2027. Update this file each April.
 */
export const TAX_YEAR = '2026/27';

/** [upper limit, rate] pairs. The last band has no upper limit. */
export type Bands = [number, number][];

export const PERSONAL_ALLOWANCE = 12570;
export const TAPER_START = 100000;

/** Limits are on taxable income, i.e. after the personal allowance. */
export const INCOME_TAX: Record<'ruk' | 'scotland', Bands> = {
  ruk: [
    [37700, 0.2],
    [125140, 0.4],
    [Infinity, 0.45],
  ],
  scotland: [
    [3967, 0.19],
    [16956, 0.2],
    [31092, 0.21],
    [62430, 0.42],
    [125140, 0.45],
    [Infinity, 0.48],
  ],
};

export const NI = { lower: 12570, upper: 50270, main: 0.08, selfEmployedMain: 0.06, top: 0.02 };

export const STUDENT_LOANS = {
  none: { label: 'None', threshold: Infinity, rate: 0 },
  plan1: { label: 'Plan 1', threshold: 26900, rate: 0.09 },
  plan2: { label: 'Plan 2', threshold: 29385, rate: 0.09 },
  plan4: { label: 'Plan 4 (Scotland)', threshold: 33795, rate: 0.09 },
  plan5: { label: 'Plan 5', threshold: 25000, rate: 0.09 },
};
export const POSTGRAD = { threshold: 21000, rate: 0.06 };

export const QUALIFYING = { lower: 6240, upper: 50270 };

export const CHILD_BENEFIT = { first: 27.05, other: 17.9, chargeFrom: 60000, chargeFull: 80000 };

export const ISA_LIMIT = 20000;
export const LISA_LIMIT = 4000;
export const LISA_BONUS = 0.25;
export const PENSION_ALLOWANCE = 60000;
export const TAX_FREE_LUMP_CAP = 268275;
export const FSCS_LIMIT = 120000;
export const STATE_PENSION_WEEK = 241.3;
export const MIN_PENSION_AGE = 57;

/** Pensions UK Retirement Living Standards, 2026 update: yearly spending after tax. */
export const LIVING_STANDARDS = {
  one: { Minimum: 13900, Moderate: 32700, Comfortable: 45400 },
  two: { Minimum: 22500, Moderate: 45400, Comfortable: 62700 },
};

/** Capital Gains Tax. The bands follow UK-wide income tax limits, including for Scottish taxpayers. */
export const CGT = { exempt: 3000, basic: 0.18, higher: 0.24, basicBand: 37700 };
export const DIVIDENDS = { exempt: 500, basic: 0.1075, higher: 0.3575, additional: 0.3935 };
/** Income tax relief on new VCT shares: 30% before 6 April 2026, 20% since. */
export const VCT = { oldRelief: 0.3, relief: 0.2, changed: '2026-04-06', years: 5 };
