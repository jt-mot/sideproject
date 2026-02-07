import type { RetirementInputs } from '../utils/retirement';

interface InputFormProps {
  inputs: RetirementInputs;
  onChange: (inputs: RetirementInputs) => void;
}

function SliderInput({
  label,
  value,
  min,
  max,
  step,
  unit,
  prefix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  prefix?: string;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="flex justify-between items-baseline mb-1">
        <label className="text-sm font-medium text-slate-700">{label}</label>
        <span className="text-sm font-semibold text-primary-700">
          {prefix}
          {value.toLocaleString()}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-primary-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
      />
      <div className="flex justify-between text-xs text-slate-400 mt-0.5">
        <span>
          {prefix}
          {min.toLocaleString()}
          {unit}
        </span>
        <span>
          {prefix}
          {max.toLocaleString()}
          {unit}
        </span>
      </div>
    </div>
  );
}

export default function InputForm({ inputs, onChange }: InputFormProps) {
  const update = (field: keyof RetirementInputs, value: number) => {
    onChange({ ...inputs, [field]: value });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <h2 className="text-lg font-semibold text-slate-900 mb-6">
        Your Information
      </h2>
      <div className="space-y-5">
        <SliderInput
          label="Current Age"
          value={inputs.currentAge}
          min={18}
          max={80}
          step={1}
          onChange={(v) => update('currentAge', v)}
        />
        <SliderInput
          label="Retirement Age"
          value={inputs.retirementAge}
          min={inputs.currentAge + 1}
          max={85}
          step={1}
          onChange={(v) => update('retirementAge', v)}
        />
        <SliderInput
          label="Current Savings"
          value={inputs.currentSavings}
          min={0}
          max={2000000}
          step={5000}
          prefix="$"
          onChange={(v) => update('currentSavings', v)}
        />
        <SliderInput
          label="Monthly Contribution"
          value={inputs.monthlyContribution}
          min={0}
          max={10000}
          step={100}
          prefix="$"
          onChange={(v) => update('monthlyContribution', v)}
        />
        <SliderInput
          label="Expected Annual Return"
          value={inputs.annualReturnRate}
          min={1}
          max={15}
          step={0.5}
          unit="%"
          onChange={(v) => update('annualReturnRate', v)}
        />
        <SliderInput
          label="Expected Inflation Rate"
          value={inputs.annualInflationRate}
          min={0}
          max={8}
          step={0.5}
          unit="%"
          onChange={(v) => update('annualInflationRate', v)}
        />
        <SliderInput
          label="Desired Monthly Income (today's $)"
          value={inputs.desiredMonthlyIncome}
          min={1000}
          max={20000}
          step={500}
          prefix="$"
          onChange={(v) => update('desiredMonthlyIncome', v)}
        />
      </div>
    </div>
  );
}
