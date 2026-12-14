import { Plus } from 'lucide-react'
import { useState } from 'react'
import { GUIDED_TARGETS, bucketTotals, pctOfIncome, totalIncome, totalPlanned } from '../lib/calc'
import { formatINR, formatPct } from '../lib/format'
import { useBudgetStore } from '../store/budgetStore'
import { BUCKETS, BUCKET_LABELS } from '../types'
import { AddCategoryDialog } from './AddCategoryDialog'
import { BUCKET_STYLES } from './bucketStyles'
import { CategoryRow } from './CategoryRow'
import { btn, card, sectionTitle } from './ui'

export function CategoriesCard() {
  const categories = useBudgetStore((s) => s.categories)
  const incomes = useBudgetStore((s) => s.incomes)
  const mode = useBudgetStore((s) => s.mode)
  const [pickerOpen, setPickerOpen] = useState(false)

  const income = totalIncome(incomes)
  const guided = mode === 'guided'
  const totals = bucketTotals(categories)

  return (
    <section aria-labelledby="categories-title" className={card}>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <h2 id="categories-title" className={sectionTitle}>
          Monthly spending plan
        </h2>
        <p className="text-sm text-ink-2">
          Planned <span className="font-semibold text-ink">{formatINR(totalPlanned(categories))}</span>
        </p>
      </div>

      {categories.length === 0 ? (
        <p className="mt-3 rounded-lg bg-subtle px-3 py-4 text-center text-sm text-ink-2">
          No categories yet. Add the things you spend on each month.
        </p>
      ) : guided ? (
        <div className="divide-y divide-line">
          {BUCKETS.map((bucket) => {
            const items = categories.filter((c) => c.bucket === bucket)
            return (
              <div key={bucket} className="pt-3 first:pt-2">
                <h3 className="flex flex-wrap items-center gap-x-2 text-sm">
                  <span aria-hidden="true" className={`size-2.5 rounded-sm ${BUCKET_STYLES[bucket].swatch}`} />
                  <span className="font-semibold">{BUCKET_LABELS[bucket]}</span>
                  <span className="text-ink-2">
                    · {formatINR(totals[bucket])}
                    {income > 0 && ` · ${formatPct(pctOfIncome(totals[bucket], income))} of income`}
                    {` (target ${bucket === 'savings' ? 'at least' : 'up to'} ${GUIDED_TARGETS[bucket]}%)`}
                  </span>
                </h3>
                {items.length === 0 ? (
                  <p className="py-3 text-sm text-ink-2">Nothing in {BUCKET_LABELS[bucket]} yet.</p>
                ) : (
                  <ul className="divide-y divide-line/60">
                    {items.map((c) => (
                      <CategoryRow key={c.id} category={c} showBucket />
                    ))}
                  </ul>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <ul className="divide-y divide-line/60">
          {categories.map((c) => (
            <CategoryRow key={c.id} category={c} showBucket={false} />
          ))}
        </ul>
      )}

      <div className="mt-3 print:hidden">
        <button type="button" className={btn} onClick={() => setPickerOpen(true)}>
          <Plus className="size-4" aria-hidden="true" /> Add category
        </button>
      </div>

      <AddCategoryDialog open={pickerOpen} onClose={() => setPickerOpen(false)} />
    </section>
  )
}
