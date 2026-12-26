# My money plan

A UK personal finance dashboard in pounds: income and take-home pay, budget, savings goals, debts,
mortgage, buying a home, retirement and net worth. Every page shares one set of figures.

- `npm install` then `npm run dev` runs it locally
- `npm run build` makes a single file, `dist/index.html`, that opens in any browser
- `npm test` checks the calculations

**Every April:** update the rates in `src/lib/rates.ts`, the few amounts quoted in the text under
`src/pages/` (search for the old tax year and figures), and the expected values in `src/lib/lib.test.ts`.

Figures are saved in the browser. When published as a private Claude page, they are also saved to the
viewer's own private storage. The projections are estimates, not financial advice.
