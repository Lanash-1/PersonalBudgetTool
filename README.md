# Budget Calculator

**Live site: https://lanash-1.github.io/PersonalBudgetTool/**

A free, private monthly budget calculator in Indian Rupees (₹). Enter your income sources and planned spending, then see where your money goes using one of three methods:

- **50/30/20**: splits spending into Needs, Wants and Savings and checks each against the 50/30/20 rule.
- **Custom**: your own categories, with totals and what's left over.
- **Zero-based**: give every rupee a job until "Left to assign" reaches ₹0.

All data stays in the visitor's browser (localStorage). Nothing is uploaded.

## Features

- Multiple income sources and 22 preset Indian household categories (EMI, school fees, SIP, PPF…), plus custom ones
- Lakh/crore number formatting (₹1,00,000)
- Key numbers: total income, total planned, surplus/deficit and savings rate
- Charts: a 50/30/20 meter list with target lines and ranked spending bars, each with a table view
- CSV export, JSON backup and restore (validated before it replaces anything), and print or save as PDF
- Light, dark and system themes; mobile layout with a sticky balance bar; keyboard accessible

## Development

Requires Node 20+.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit + component tests (Vitest)
npm run build      # type-check and build to dist/
npm run preview    # serve the production build
npm run lint       # oxlint
```

> Keep the project folder name free of `#`: Vite's dev server and Vitest can't handle `#` in the project path.

## Project layout

```
src/
  lib/          pure logic: calc.ts (all budget maths), format.ts (₹ formatting),
                export.ts (CSV/JSON + import validation), presets.ts, icons.ts
  store/        zustand stores; budgetStore persists to localStorage (key budget-calculator:v1)
  components/   UI: income/category inputs, summary panels, charts, dialogs, export menu
  hooks/        useApplyTheme
```

All calculations live in `src/lib/calc.ts` as pure functions with unit tests. Components only display derived values.

## Deploying

`vite.config.ts` uses `base: './'`, so the `dist/` folder works on any static host:

- **GitHub Pages**: push to `main`, then in the repo settings set Pages → Source to "GitHub Actions". `.github/workflows/deploy.yml` builds, tests and publishes the site.
- **Netlify / Vercel**: build command `npm run build`, output directory `dist`.
