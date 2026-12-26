import { useId, useState, type ReactNode } from 'react';

interface NumProps {
  label: string; value: number; onChange: (n: number) => void;
  pre?: string; post?: string; hint?: ReactNode; min?: number; max?: number; bare?: boolean;
}
export function Num({ label, value, onChange, pre, post, hint, min = 0, max = 1e9, bare }: NumProps) {
  const id = useId();
  const [text, setText] = useState<string | null>(null);
  const shown = text ?? value.toLocaleString('en-GB', { maximumFractionDigits: 2, minimumFractionDigits: pre === '£' && value % 1 ? 2 : 0 });
  const parse = (t: string) => (t.trim() === '' ? 0 : Number(t.replace(/[£,%\s]/g, '')));
  const input = (
    <span className="box">
      {pre && <i>{pre}</i>}
      <input
        id={id} inputMode="decimal" autoComplete="off" value={shown} aria-label={bare ? label : undefined}
        onFocus={(e) => { setText(value === 0 ? '' : String(value)); const el = e.target; requestAnimationFrame(() => el.select()); }}
        onChange={(e) => {
          setText(e.target.value);
          const n = parse(e.target.value);
          if (Number.isFinite(n) && n >= min && n <= max) onChange(n);
        }}
        onBlur={() => {
          const n = text === null ? NaN : parse(text);
          if (Number.isFinite(n) && (n < min || n > max)) onChange(Math.min(max, Math.max(min, n)));
          setText(null);
        }}
      />
      {post && <i>{post}</i>}
    </span>
  );
  if (bare) return input;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {input}
      {hint && <small>{hint}</small>}
    </div>
  );
}

export function Text({ label, value, onChange, bare, max = 60 }: { label: string; value: string; onChange: (s: string) => void; bare?: boolean; max?: number }) {
  const id = useId();
  const input = (
    <span className="box">
      <input id={id} value={value} maxLength={max} autoComplete="off" aria-label={bare ? label : undefined} placeholder={bare ? label : undefined}
        onChange={(e) => onChange(e.target.value)} />
    </span>
  );
  return bare ? input : <div className="field"><label htmlFor={id}>{label}</label>{input}</div>;
}

export function Pick<T extends string>({ label, value, options, onChange, hint, bare }: {
  label: string; value: T; options: Record<T, string>; onChange: (v: T) => void; hint?: ReactNode; bare?: boolean;
}) {
  const id = useId();
  const select = (
    <span className="box">
      <select id={id} value={value} aria-label={bare ? label : undefined} onChange={(e) => onChange(e.target.value as T)}>
        {(Object.entries(options) as [T, string][]).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
    </span>
  );
  if (bare) return select;
  return <div className="field"><label htmlFor={id}>{label}</label>{select}{hint && <small>{hint}</small>}</div>;
}

export function Tick({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return <label className="tick"><input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />{label}</label>;
}

export const Remove = ({ what, onClick }: { what: string; onClick: () => void }) => (
  <button type="button" className="remove" aria-label={`Remove ${what || 'this line'}`} title="Remove" onClick={onClick}>
    <svg viewBox="0 0 16 16" width="14" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
  </button>
);

export function Day({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint?: ReactNode }) {
  const id = useId();
  return (
    <div className="field"><label htmlFor={id}>{label}</label>
      <span className="box"><input id={id} type="date" value={value} onChange={(e) => onChange(e.target.value)} /></span>
      {hint && <small>{hint}</small>}
    </div>
  );
}
