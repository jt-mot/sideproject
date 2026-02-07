export interface RetirementInputs {
  currentAge: number;
  retirementAge: number;
  currentSavings: number;
  monthlyContribution: number;
  annualReturnRate: number;
  annualInflationRate: number;
  desiredMonthlyIncome: number;
}

export interface YearProjection {
  age: number;
  year: number;
  balance: number;
  balanceInflationAdjusted: number;
  contributions: number;
  earnings: number;
}

export interface RetirementResult {
  projections: YearProjection[];
  totalAtRetirement: number;
  totalAtRetirementReal: number;
  totalContributions: number;
  totalEarnings: number;
  yearsOfRetirementIncome: number;
  monthlyIncomeAtRetirement: number;
  onTrack: boolean;
  savingsGap: number;
}

export function calculateRetirement(inputs: RetirementInputs): RetirementResult {
  const {
    currentAge,
    retirementAge,
    currentSavings,
    monthlyContribution,
    annualReturnRate,
    annualInflationRate,
    desiredMonthlyIncome,
  } = inputs;

  const yearsToRetirement = retirementAge - currentAge;
  const monthlyReturnRate = annualReturnRate / 100 / 12;
  const currentYear = new Date().getFullYear();

  const projections: YearProjection[] = [];
  let balance = currentSavings;
  let totalContributions = currentSavings;
  let totalEarnings = 0;

  for (let year = 0; year <= yearsToRetirement; year++) {
    const inflationFactor = Math.pow(1 + annualInflationRate / 100, year);

    projections.push({
      age: currentAge + year,
      year: currentYear + year,
      balance: Math.round(balance),
      balanceInflationAdjusted: Math.round(balance / inflationFactor),
      contributions: Math.round(totalContributions),
      earnings: Math.round(totalEarnings),
    });

    if (year < yearsToRetirement) {
      for (let month = 0; month < 12; month++) {
        const monthlyEarnings = balance * monthlyReturnRate;
        totalEarnings += monthlyEarnings;
        balance += monthlyEarnings + monthlyContribution;
        totalContributions += monthlyContribution;
      }
    }
  }

  const totalAtRetirement = Math.round(balance);
  const inflationFactorAtRetirement = Math.pow(
    1 + annualInflationRate / 100,
    yearsToRetirement
  );
  const totalAtRetirementReal = Math.round(balance / inflationFactorAtRetirement);

  // Calculate how many years of retirement income the savings can support
  // using a 4% safe withdrawal rate adjusted for inflation
  const realReturnRate = (annualReturnRate - annualInflationRate) / 100;
  const monthlyRealReturn = realReturnRate / 12;
  const desiredMonthlyReal = desiredMonthlyIncome;

  let retirementBalance = totalAtRetirementReal;
  let months = 0;
  while (retirementBalance > 0 && months < 600) {
    // cap at 50 years
    retirementBalance =
      retirementBalance * (1 + monthlyRealReturn) - desiredMonthlyReal;
    months++;
  }
  const yearsOfRetirementIncome = Math.round((months / 12) * 10) / 10;

  // Monthly income sustainable at 4% withdrawal rate
  const monthlyIncomeAtRetirement = Math.round(
    (totalAtRetirementReal * 0.04) / 12
  );

  const annualDesired = desiredMonthlyIncome * 12;
  const neededAtRetirement = annualDesired / 0.04;
  const savingsGap = Math.round(neededAtRetirement - totalAtRetirementReal);
  const onTrack = savingsGap <= 0;

  return {
    projections,
    totalAtRetirement,
    totalAtRetirementReal,
    totalContributions: Math.round(totalContributions),
    totalEarnings: Math.round(totalEarnings),
    yearsOfRetirementIncome,
    monthlyIncomeAtRetirement,
    onTrack,
    savingsGap,
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}
