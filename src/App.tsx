import { useState, useMemo } from 'react';
import InputForm from './components/InputForm';
import ProjectionChart from './components/ProjectionChart';
import SummaryCards from './components/SummaryCards';
import BreakdownChart from './components/BreakdownChart';
import type { RetirementInputs } from './utils/retirement';
import { calculateRetirement } from './utils/retirement';

const defaultInputs: RetirementInputs = {
  currentAge: 30,
  retirementAge: 65,
  currentSavings: 50000,
  monthlyContribution: 1000,
  annualReturnRate: 7,
  annualInflationRate: 3,
  desiredMonthlyIncome: 5000,
};

export default function App() {
  const [inputs, setInputs] = useState<RetirementInputs>(defaultInputs);

  const result = useMemo(() => calculateRetirement(inputs), [inputs]);

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Retirement Planning Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Plan your financial future with interactive projections
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <InputForm inputs={inputs} onChange={setInputs} />
          </div>

          <div className="lg:col-span-2 space-y-6">
            <ProjectionChart
              projections={result.projections}
              retirementAge={inputs.retirementAge}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SummaryCards
                result={result}
                retirementAge={inputs.retirementAge}
                currentAge={inputs.currentAge}
              />
              <BreakdownChart result={result} />
            </div>
          </div>
        </div>
      </main>

      <footer className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        <p className="text-xs text-slate-400 text-center">
          This calculator is for informational purposes only and does not
          constitute financial advice. Consult a qualified financial advisor for
          personalized guidance.
        </p>
      </footer>
    </div>
  );
}
