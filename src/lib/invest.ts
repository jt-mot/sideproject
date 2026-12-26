import type { Asset, Holding } from './plan';
import { CGT, DIVIDENDS, INCOME_TAX, VCT } from './rates';
import { allowance } from './tax';

/** ISAs and VCTs are free of Capital Gains Tax. */
export const taxable = (a: Asset) => a === 'fund' || a === 'crypto' || a === 'other';
/** Zero until the cost is filled in, so a missing cost never looks like profit. */
export const gainOf = (h: Holding) => (h.paid > 0 ? h.value - h.paid : 0);

/** Tax on a gain, given gains already made this tax year and yearly income (after pension payments). */
export function capitalGains(gain: number, used: number, income: number) {
  const free = Math.max(0, CGT.exempt - used);
  const charged = Math.max(0, gain - free);
  // Earlier gains above the exempt amount have already used some of the basic-rate band.
  const band = Math.max(0, CGT.basicBand - Math.max(0, income - allowance(income)) - Math.max(0, used - CGT.exempt));
  const low = Math.min(charged, band);
  return { free, charged, tax: low * CGT.basic + (charged - low) * CGT.higher };
}

/** How much of a holding could be sold before any tax is due. */
export function taxFreeSale(h: Holding, used: number): number {
  const gain = gainOf(h);
  if (gain <= 0) return h.value;
  return h.value * Math.min(1, Math.max(0, CGT.exempt - used) / gain);
}

/** Tax on dividends from holdings outside ISAs and VCTs, on top of other income. */
export function dividendTax(dividends: number, income: number): number {
  const free = allowance(income + dividends);
  const [basicTo, higherTo] = [INCOME_TAX.ruk[0][0], INCOME_TAX.ruk[1][0]];
  const from = Math.max(0, income - free);
  const to = Math.max(0, income + dividends - free);
  let start = Math.min(to, from + DIVIDENDS.exempt);
  let tax = 0;
  for (const [limit, rate] of [[basicTo, DIVIDENDS.basic], [higherTo, DIVIDENDS.higher], [Infinity, DIVIDENDS.additional]]) {
    if (to > start && start < limit) {
      const end = Math.min(to, limit);
      tax += (end - start) * rate;
      start = end;
    }
  }
  return tax;
}

/** VCT income tax relief has to be repaid if the shares are sold within five years. */
export function vctStatus(h: Holding, now = new Date()) {
  if (!h.bought) return null;
  const [y, m, d] = h.bought.split('-').map(Number);
  const until = new Date(y + VCT.years, m - 1, d);
  const rate = h.bought < VCT.changed ? VCT.oldRelief : VCT.relief;
  return { until, safe: now >= until, atRisk: Math.min(h.paid, h.value) * rate };
}
