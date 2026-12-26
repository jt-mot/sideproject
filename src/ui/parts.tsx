import type { ReactNode } from 'react';
import {
  Area, Bar, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { gbp, short } from '../lib/format';

export const Hero = ({ title, children }: { title: string; children?: ReactNode }) => (
  <section className="hero"><div className="wrap"><h1>{title}</h1>{children}</div></section>
);
export const Panel = ({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) => (
  <section className="panel"><h2>{title}</h2>{intro && <p className="intro">{intro}</p>}{children}</section>
);
export const Figs = ({ items }: { items: { label: string; value: string; note?: ReactNode; bad?: boolean }[] }) => (
  <dl className="figs">
    {items.map((f) => (
      <div key={f.label} className={f.bad ? 'bad' : undefined}><dt>{f.label}</dt><dd>{f.value}</dd>{f.note && <dd className="note">{f.note}</dd>}</div>
    ))}
  </dl>
);
export const Note = ({ bad, children }: { bad?: boolean; children: ReactNode }) => (
  <p className={bad ? 'callout bad' : 'callout'}>{bad && <strong>Watch out: </strong>}{children}</p>
);

/** Labelled horizontal bars with the amount printed beside each. */
export function Bars({ rows, max }: { rows: { label: string; value: number; bad?: boolean; note?: string }[]; max?: number }) {
  const top = max ?? Math.max(1, ...rows.map((r) => Math.abs(r.value)));
  return (
    <ul className="bars">
      {rows.map((r) => (
        <li key={r.label} className={r.bad ? 'bad' : undefined}>
          <span>{r.label}</span>
          <span className="track"><b style={{ width: `${Math.min(100, (Math.abs(r.value) / top) * 100)}%` }} /></span>
          <strong>{gbp(r.value)}</strong>
          {r.note && <small>{r.note}</small>}
        </li>
      ))}
    </ul>
  );
}

export const Meter = ({ value, max, label }: { value: number; max: number; label: string }) => (
  <div className="meter" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(value, max)}>
    <b style={{ width: `${max > 0 ? Math.min(100, (value / max) * 100) : 0}%` }} />
  </div>
);

export interface Series { key: string; name: string; color: string; kind?: 'line' | 'area' | 'bar'; stack?: boolean }
type Row = Record<string, number>;

/** Round axis steps (1, 2, 2.5 or 5 times a power of ten) that cover the data. */
function axisTicks(data: Row[], series: Series[]): number[] {
  const stacked = series.some((s) => s.stack || s.kind === 'bar');
  const values = data.flatMap((r) => (stacked ? [series.reduce((t, s) => t + (r[s.key] ?? 0), 0)] : series.map((s) => r[s.key] ?? 0)));
  const max = Math.max(1, ...values);
  const min = Math.min(0, ...values);
  const rough = (max - min) / 4;
  const unit = 10 ** Math.floor(Math.log10(rough));
  const step = unit * ([1, 2, 2.5, 5, 10].find((k) => k * unit >= rough) ?? 10);
  const from = Math.floor(min / step);
  return Array.from({ length: Math.ceil(max / step) - from + 1 }, (_, i) => (from + i) * step);
}

export function Chart({ data, x, xName, series, mark, tableEvery = 1, label }: {
  data: Row[]; x: string; xName: string; series: Series[]; label: string; tableEvery?: number;
  mark?: { x?: number; y?: number; text: string };
}) {
  const ticks = axisTicks(data, series);
  const table = data.filter((_, i) => i % tableEvery === 0 || i === data.length - 1);
  return (
    <figure className="chart">
      {series.length > 1 && (
        <ul className="legend">{series.map((s) => <li key={s.key}><i className={s.kind} style={{ background: s.color }} />{s.name}</li>)}</ul>
      )}
      <div className="plot" role="img" aria-label={label}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 22, right: 12, left: 0, bottom: 18 }}>
            <CartesianGrid vertical={false} stroke="var(--grid)" />
            <XAxis dataKey={x} tickLine={false} axisLine={{ stroke: 'var(--axis)' }} tick={{ fontSize: 13, fill: 'var(--soft)' }}
              minTickGap={24} label={{ value: xName, position: 'insideBottom', offset: -12, fontSize: 13, fill: 'var(--soft)' }} />
            <YAxis ticks={ticks} domain={[ticks[0], ticks[ticks.length - 1]]} interval={0} tickFormatter={short} tickLine={false} axisLine={false} width={62} tick={{ fontSize: 13, fill: 'var(--soft)' }} />
            <Tooltip
              isAnimationActive={false}
              cursor={{ stroke: 'var(--axis)', fill: 'var(--grid)', fillOpacity: 0.5 }}
              content={({ active, payload, label: at }) => (active && payload?.length ? (
                <div className="tip">
                  <span>{xName} {at}</span>
                  {series.map((s) => {
                    const v = payload.find((p) => p.dataKey === s.key)?.value;
                    return <div key={s.key}><i style={{ background: s.color }} /><strong>{gbp(Number(v ?? 0))}</strong> {s.name}</div>;
                  })}
                </div>
              ) : null)}
            />
            {series.map((s) => {
              const common = { key: s.key, dataKey: s.key, name: s.name, isAnimationActive: false };
              if (s.kind === 'bar') return <Bar {...common} key={s.key} fill={s.color} stackId="b" maxBarSize={24} stroke="var(--bg)" strokeWidth={1} />;
              if (s.kind === 'area') return <Area {...common} key={s.key} type="linear" stroke={s.color} strokeWidth={2} fill={s.color} fillOpacity={s.stack ? 0.25 : 0.12} stackId={s.stack ? 'a' : undefined} />;
              return <Line {...common} key={s.key} type="linear" stroke={s.color} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: 'var(--bg)', strokeWidth: 2 }} />;
            })}
            {mark && (
              <ReferenceLine x={mark.x} y={mark.y} stroke="var(--soft)" strokeWidth={1.5} strokeDasharray="6 4"
                label={{ value: mark.text, position: mark.y === undefined ? 'top' : 'insideBottomRight', fontSize: 13, fill: 'var(--soft)' }} />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <details><summary>See these numbers as a table</summary>
        <div className="scroll"><table>
          <thead><tr><th>{xName}</th>{series.map((s) => <th key={s.key}>{s.name}</th>)}</tr></thead>
          <tbody>{table.map((r) => <tr key={r[x]}><td>{r[x]}</td>{series.map((s) => <td key={s.key}>{gbp(r[s.key] ?? 0)}</td>)}</tr>)}</tbody>
        </table></div>
      </details>
    </figure>
  );
}
