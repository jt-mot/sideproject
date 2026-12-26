export const gbp = (n: number, pence = false) => {
  const s = Math.abs(n).toLocaleString('en-GB', {
    style: 'currency', currency: 'GBP', minimumFractionDigits: pence ? 2 : 0, maximumFractionDigits: pence ? 2 : 0,
  });
  return (pence ? n <= -0.005 : n <= -0.5) ? `−${s}` : s;
};
export const short = (n: number) => {
  const a = Math.abs(n);
  const s = n < 0 ? '−' : '';
  if (a >= 1e6) return `${s}£${+(a / 1e6).toFixed(2)}m`;
  if (a >= 1e4) return `${s}£${+(a / 1e3).toFixed(1)}k`;
  return gbp(n);
};
export const monthAhead = (months: number) => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth() + months, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
};
export const span = (months: number) => {
  const y = Math.floor(months / 12);
  const m = Math.round(months % 12);
  const part = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
  if (y && m) return `${part(y, 'year')} ${part(m, 'month')}`;
  return y ? part(y, 'year') : part(m, 'month');
};
