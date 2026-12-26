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

export const PROPERTY_TAX = {
  england: {
    name: 'Stamp Duty',
    standard: [[125000, 0], [250000, 0.02], [925000, 0.05], [1500000, 0.1], [Infinity, 0.12]] as Bands,
    additional: [[125000, 0.05], [250000, 0.07], [925000, 0.1], [1500000, 0.15], [Infinity, 0.17]] as Bands,
  },
  scotland: {
    name: 'Land and Buildings Transaction Tax',
    standard: [[145000, 0], [250000, 0.02], [325000, 0.05], [750000, 0.1], [Infinity, 0.12]] as Bands,
    additional: [[145000, 0.08], [250000, 0.1], [325000, 0.13], [750000, 0.18], [Infinity, 0.2]] as Bands,
  },
  wales: {
    name: 'Land Transaction Tax',
    standard: [[225000, 0], [400000, 0.06], [750000, 0.075], [1500000, 0.1], [Infinity, 0.12]] as Bands,
    additional: [[180000, 0.05], [250000, 0.085], [400000, 0.1], [750000, 0.125], [1500000, 0.15], [Infinity, 0.17]] as Bands,
  },
};
export const FTB_ENGLAND = { nil: 300000, max: 500000, rate: 0.05 };
export const FTB_SCOTLAND_NIL = 175000;
