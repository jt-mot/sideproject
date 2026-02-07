import type { RetirementResult } from '../utils/retirement';
import { formatCurrency } from '../utils/retirement';

interface SummaryCardsProps {
  result: RetirementResult;
  retirementAge: number;
  currentAge: number;
}

function Card({
  title,
  value,
  subtitle,
  variant = 'default',
}: {
  title: string;
  value: string;
  subtitle?: string;
  variant?: 'default' | 'success' | 'warning' | 'danger';
}) {
  const borderColors = {
    default: 'border-l-primary-500',
    success: 'border-l-success-500',
    warning: 'border-l-warning-500',
    danger: 'border-l-danger-500',
  };

  const valueColors = {
    default: 'text-primary-700',
    success: 'text-success-600',
    warning: 'text-warning-600',
    danger: 'text-danger-600',
  };

  return (
    <div
      className={`bg-white rounded-xl shadow-sm border border-slate-200 border-l-4 ${borderColors[variant]} p-4`}
    >
      <p className="text-sm text-slate-500">{title}</p>
      <p className={`text-2xl font-bold mt-1 ${valueColors[variant]}`}>
        {value}
      </p>
      {subtitle && (
        <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
      )}
    </div>
  );
}

export default function SummaryCards({
  result,
  retirementAge,
  currentAge,
}: SummaryCardsProps) {
  const yearsToRetirement = retirementAge - currentAge;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          Retirement Summary
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <Card
            title="Projected Savings"
            value={formatCurrency(result.totalAtRetirement)}
            subtitle={`At age ${retirementAge} (nominal)`}
          />
          <Card
            title="In Today's Dollars"
            value={formatCurrency(result.totalAtRetirementReal)}
            subtitle="Inflation-adjusted"
            variant="default"
          />
          <Card
            title="Total Contributions"
            value={formatCurrency(result.totalContributions)}
            subtitle={`Over ${yearsToRetirement} years`}
          />
          <Card
            title="Investment Earnings"
            value={formatCurrency(result.totalEarnings)}
            subtitle="Compound growth"
            variant="success"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          Income Analysis
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <Card
            title="Sustainable Monthly Income"
            value={formatCurrency(result.monthlyIncomeAtRetirement)}
            subtitle="4% withdrawal rate (today's $)"
            variant={result.onTrack ? 'success' : 'warning'}
          />
          <Card
            title="Income Duration"
            value={`${result.yearsOfRetirementIncome} years`}
            subtitle="At desired spending level"
            variant={result.yearsOfRetirementIncome >= 30 ? 'success' : 'warning'}
          />
        </div>

        <div
          className={`mt-4 p-4 rounded-lg ${
            result.onTrack
              ? 'bg-green-50 border border-green-200'
              : 'bg-amber-50 border border-amber-200'
          }`}
        >
          {result.onTrack ? (
            <p className="text-sm text-green-800">
              You're on track! Your projected savings can support your desired
              retirement income using the 4% rule.
            </p>
          ) : (
            <div className="text-sm text-amber-800">
              <p className="font-medium">
                Gap: {formatCurrency(result.savingsGap)} (in today's dollars)
              </p>
              <p className="mt-1">
                Consider increasing contributions, adjusting your retirement
                age, or revisiting your income target.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
