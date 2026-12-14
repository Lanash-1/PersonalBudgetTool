import { useBudget } from '../store/budgetStore'
import { CategoryBars } from './CategoryBars'
import { KeyNumbers } from './KeyNumbers'
import { CustomPanel, GuidedPanel, ZeroBasedPanel } from './ModePanels'
import { card } from './ui'

export function SummaryPanel() {
  const budget = useBudget()

  return (
    <section aria-labelledby="summary-title" className="space-y-4">
      <div className={card}>
        <h2 id="summary-title" className="mb-3 text-base font-semibold">
          Summary
        </h2>
        <KeyNumbers budget={budget} />
      </div>
      <div className={card}>
        {budget.mode === 'guided' && <GuidedPanel budget={budget} />}
        {budget.mode === 'custom' && <CustomPanel budget={budget} />}
        {budget.mode === 'zeroBased' && <ZeroBasedPanel budget={budget} />}
      </div>
      <div className={card}>
        <CategoryBars budget={budget} />
      </div>
    </section>
  )
}
