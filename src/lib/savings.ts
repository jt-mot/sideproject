import type { Pot } from './plan';
import { LISA_BONUS, LISA_LIMIT } from './rates';

/** Balance after each month, starting with today. Lifetime ISA payments get the 25% government bonus. */
export function growPot(pot: Pot, months: number): number[] {
  const r = (1 + pot.rate / 100) ** (1 / 12) - 1;
  const bonus = pot.kind === 'lisa' ? Math.min(pot.monthly, LISA_LIMIT / 12) * LISA_BONUS : 0;
  const out = [pot.saved];
  for (let i = 1; i <= months; i++) out.push(out[i - 1] * (1 + r) + pot.monthly + bonus);
  return out;
}

/** Months until the target is reached: 0 if already there, null if it never is (within 50 years). */
export function monthsToTarget(pot: Pot): number | null {
  if (pot.saved >= pot.target) return 0;
  const i = growPot(pot, 600).findIndex((b) => b >= pot.target);
  return i < 0 ? null : i;
}

export function monthlyNeeded(pot: Pot, months: number): number {
  let lo = 0;
  let hi = pot.target;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (growPot({ ...pot, monthly: mid }, months)[months] >= pot.target) hi = mid;
    else lo = mid;
  }
  return hi;
}
