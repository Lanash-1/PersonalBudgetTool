import { ChartBar, Table2 } from 'lucide-react'
import { useState } from 'react'
import { pctOfIncome, rankedCategories, totalIncome } from '../lib/calc'
import { compactINR, formatINR, formatPct } from '../lib/format'
import { BUCKETS, BUCKET_LABELS, type BudgetData } from '../types'
import { BUCKET_STYLES } from './bucketStyles'

/**
 * Spending by category as ranked horizontal bars (largest first) on one baseline.
 * In 50/30/20 mode bars take their bucket colour, with a legend; otherwise one hue.
 * Every value is also printed at the bar tip and in the table view, so the hover
 * tooltip only adds detail.
 */
export function CategoryBars({ budget }: { budget: BudgetData }) {
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const ranked = rankedCategories(budget.categories)
  const income = totalIncome(budget.incomes)
  const max = ranked[0]?.amount ?? 0
  const byBucket = budget.mode === 'guided'

  return (
    <figure>
      <div className="mb-3 flex items-center justify-between gap-2">
        <figcaption className="text-sm font-semibold">Spending by category</figcaption>
        {ranked.length > 0 && (
          <div role="group" aria-label="View as" className="flex rounded-lg bg-subtle p-0.5 print:hidden">
            {(['chart', 'table'] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={`inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  view === v ? 'bg-card text-ink shadow-sm' : 'text-ink-2 hover:text-ink'
                }`}
              >
                {v === 'chart' ? <ChartBar className="size-3.5" aria-hidden="true" /> : <Table2 className="size-3.5" aria-hidden="true" />}
                {v === 'chart' ? 'Chart' : 'Table'}
              </button>
            ))}
          </div>
        )}
      </div>

      {ranked.length === 0 ? (
        <p className="rounded-lg bg-subtle px-3 py-6 text-center text-sm text-ink-2">
          Enter amounts in your spending plan to see where your money goes.
        </p>
      ) : view === 'table' ? (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs text-ink-2">
              <th scope="col" className="py-1.5 font-medium">Category</th>
              {byBucket && <th scope="col" className="py-1.5 font-medium">Bucket</th>}
              <th scope="col" className="py-1.5 text-right font-medium">Amount</th>
              <th scope="col" className="py-1.5 text-right font-medium">% of income</th>
            </tr>
          </thead>
          <tbody className="tabular">
            {ranked.map((c) => (
              <tr key={c.id} className="border-b border-line/60 last:border-0">
                <th scope="row" className="py-1.5 pr-2 text-left font-normal">{c.name || 'Untitled'}</th>
                {byBucket && <td className="py-1.5 pr-2 text-ink-2">{BUCKET_LABELS[c.bucket]}</td>}
                <td className="py-1.5 text-right">{formatINR(c.amount)}</td>
                <td className="py-1.5 text-right text-ink-2">{formatPct(pctOfIncome(c.amount, income))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <>
          {byBucket && (
            <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2" aria-label="Legend">
              {BUCKETS.map((b) => (
                <li key={b} className="flex items-center gap-1.5">
                  <span aria-hidden="true" className={`size-2.5 rounded-sm ${BUCKET_STYLES[b].swatch}`} />
                  {BUCKET_LABELS[b]}
                </li>
              ))}
            </ul>
          )}
          <ul className="space-y-0.5">
            {ranked.map((c) => {
              const share = max > 0 ? c.amount / max : 0
              const detail = `${c.name || 'Untitled'}: ${formatINR(c.amount)}, ${formatPct(pctOfIncome(c.amount, income))} of income${
                byBucket ? ` (${BUCKET_LABELS[c.bucket]})` : ''
              }`
              return (
                <li
                  key={c.id}
                  tabIndex={0}
                  aria-label={detail}
                  className="group relative grid grid-cols-[minmax(0,7.5rem)_1fr] items-center gap-3 rounded-md px-1 py-1 outline-none hover:bg-subtle focus-visible:ring-2 focus-visible:ring-accent sm:grid-cols-[minmax(0,9rem)_1fr]"
                >
                  <span className="truncate text-xs text-ink-2" aria-hidden="true">
                    {c.name || 'Untitled'}
                  </span>
                  <span className="flex min-w-0 items-center gap-1.5" aria-hidden="true">
                    <span
                      className={`h-3.5 shrink-0 rounded-r-[4px] transition-opacity group-hover:opacity-80 ${byBucket ? BUCKET_STYLES[c.bucket].bar : 'bg-accent'}`}
                      style={{ width: `calc((100% - 3.75rem) * ${share})`, minWidth: '2px' }}
                    />
                    <span className="tabular whitespace-nowrap text-xs font-medium text-ink">{compactINR(c.amount)}</span>
                  </span>
                  {/* Tooltip: value first, then the label. Shown on hover and keyboard focus. */}
                  <span
                    role="presentation"
                    aria-hidden="true"
                    className="pointer-events-none invisible absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/3 whitespace-nowrap rounded-lg border border-line bg-card px-2.5 py-1.5 text-xs opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100 print:hidden"
                  >
                    <span className="font-semibold text-ink">{formatINR(c.amount)}</span>
                    <span className="text-ink-2"> · {formatPct(pctOfIncome(c.amount, income))} of income</span>
                    <span className="block text-ink-2">{c.name || 'Untitled'}{byBucket ? ` · ${BUCKET_LABELS[c.bucket]}` : ''}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </figure>
  )
}
