import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { RetirementResult } from '../utils/retirement';
import { formatCurrency } from '../utils/retirement';

interface BreakdownChartProps {
  result: RetirementResult;
}

const COLORS = ['#3b82f6', '#22c55e'];

export default function BreakdownChart({ result }: BreakdownChartProps) {
  const data = [
    { name: 'Contributions', value: result.totalContributions },
    { name: 'Investment Growth', value: result.totalEarnings },
  ];

  const earningsPercent = Math.round(
    (result.totalEarnings / result.totalAtRetirement) * 100
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <h2 className="text-lg font-semibold text-slate-900 mb-4">
        Savings Breakdown
      </h2>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((_entry, index) => (
                <Cell key={index} fill={COLORS[index]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => formatCurrency(value as number)}
              contentStyle={{
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                fontSize: '13px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex justify-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary-500" />
          <span className="text-slate-600">Contributions</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-success-500" />
          <span className="text-slate-600">
            Growth ({earningsPercent}%)
          </span>
        </div>
      </div>
    </div>
  );
}
