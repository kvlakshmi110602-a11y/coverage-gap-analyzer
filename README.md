# Coverage Gap Analyzer

An accessible, full-stack sample project by **Venkata Lakshmi Kothapalli** (Full Stack Developer) that estimates whether a household's existing life-insurance coverage matches its needs — using the classic **needs method** — and shows the **gap**, an explainable **breakdown**, **50% / 75% / 100% coverage scenarios**, and an **affordability check** against a monthly budget. All data is fake/sample and every rate is illustrative: this is a software sample, **not financial advice and not a quote**.

![Architecture diagram](docs/architecture.svg)

```mermaid
flowchart LR
  A[Household inputs<br/>income · dependents · debts · goals] --> B[Needs method<br/>lib/coverage.js]
  B --> C[Gross need − resources<br/>existing cover + liquid assets]
  C --> D{Gap?}
  D -->|gap > 0| E[Status band + breakdown<br/>+ premium estimate]
  D -->|gap = 0| F[Covered<br/>surplus shown]
  E --> G[50% / 75% / 100% scenarios<br/>vs monthly budget]
  G --> H[Action plan]
  F --> H
```

## Features
- **Needs method, shown line by line**: income replacement (years × income, scaled by dependents: ×0.6 none, ×0.85 one, ×1.0 two or more) + debts + education goal + final expenses, minus existing coverage and liquid assets. The breakdown sums exactly to gross need − resources (tested)
- **Gap, surplus, coverage ratio, status band** (covered / mostly-covered ≥75% / under-covered ≥40% / significantly-under-covered) — status is text, never colour alone
- **Illustrative premium estimate** by age band and smoker status (sample rate per $1,000 of term cover), an **affordability check** against the monthly budget, and "what the budget alone could buy" rounded down to the nearest $10k
- **Scenarios**: 50% / 75% / 100% of the gap with premium and remaining gap, so partial cover is a visible, honest option instead of all-or-nothing
- **3 sample profiles** (young family: $1.855M need, $1.51M gap, 19% covered; single professional: $192k gap; near retirement: covered with surplus) plus a generated action plan
- **Integer-cents money** throughout (no float drift), server-side validation with per-field errors, saved analyses via the API
- **Accessible UI** (WCAG-minded): labelled inputs, `aria-live` results, visible focus outlines, tables with captions

## Tech stack
React.js, TypeScript, JavaScript, HTML5, CSS3, Node.js (REST APIs), Jest/React Testing Library/Playwright-ready structure, WCAG accessibility, Git/GitHub. The runnable demo uses zero-install Node (built-in `http` + test runner) so it works with no `npm install`; `src/` holds the React/TypeScript component. In production, saved analyses and sample rate tables would live in MySQL/SQL Server behind authenticated APIs, and any real premium would come from a licensed quoting service — never from hard-coded sample rates.

## Run it
```bash
node server/server.js   # http://localhost:3019
npm test                # 12 tests, zero install needed
```

## API
- `GET /api/profiles` → the 3 sample household profiles
- `POST /api/analyze` `{...household inputs in cents...}` → gap, ratio, status, breakdown, scenarios, action plan; 400 with per-field errors on invalid input
- `POST /api/analyses` `{input, label}` → saves an analysis (201); `GET /api/analyses` lists saved analyses
- `GET /api/health`

## Honest limits
The needs method is a rule of thumb, not underwriting: it ignores taxes, inflation, Social Security survivor benefits, employer group-cover portability, health class, and policy type. Sample rates are invented for demonstration and must never be presented as real premiums. Saved analyses are in-memory and reset on restart. Those limits are stated in the UI, the API disclaimer, and here — not hidden.

## Author
Venkata Lakshmi Kothapalli — Full Stack Developer, United States. Contact: vlakshmik1106@gmail.com · Portfolio: https://venkata-lakshmi-kothapalli.netlify.app/
