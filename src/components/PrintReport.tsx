import { useEffect, useState } from 'react'
import { pctOfIncome, totalIncome, totalPlanned } from '../lib/calc'
import { formatINR, formatPct } from '../lib/format'
import { useBudget } from '../store/budgetStore'
import { BUCKETS, BUCKET_LABELS, MODE_LABELS, type Category } from '../types'

const th = 'border-b border-line py-1.5 text-left text-xs font-semibold text-ink-2'
const td = 'border-b border-line/70 py-1.5'

const todayLabel = () => new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

/** Hidden on screen; on paper it replaces the input forms with clean tables. */
export function PrintReport() {
  const budget = useBudget()
  const income = totalIncome(budget.incomes)
  const planned = totalPlanned(budget.categories)
  const guided = budget.mode === 'guided'
  const [date, setDate] = useState(todayLabel)

  // Refresh the date right before printing, in case the tab has been open since yesterday.
  useEffect(() => {
    const onBeforePrint = () => setDate(todayLabel())
    window.addEventListener('beforeprint', onBeforePrint)
    return () => window.removeEventListener('beforeprint', onBeforePrint)
  }, [])

  const rows = (items: Category[]) =>
    items.map((c) => (
      <tr key={c.id}>
        <td className={td}>{c.name || 'Untitled'}</td>
        <td className={`${td} text-right tabular`}>{formatINR(c.amount)}</td>
        <td className={`${td} text-right tabular text-ink-2`}>{formatPct(pctOfIncome(c.amount, income))}</td>
      </tr>
    ))

  return (
    <div className="hidden print:mb-6 print:block">
      <h1 className="text-2xl font-semibold">Monthly budget</h1>
      <p className="mb-5 text-sm text-ink-2">
        Budget Calculator · {MODE_LABELS[budget.mode]} method · {date}
      </p>

      <h2 className="mb-1 text-sm font-semibold">Income</h2>
      <table className="mb-5 w-full text-sm">
        <thead>
          <tr>
            <th className={th}>Source</th>
            <th className={`${th} text-right`}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {budget.incomes.map((i) => (
            <tr key={i.id}>
              <td className={td}>{i.name || 'Untitled'}</td>
              <td className={`${td} text-right tabular`}>{formatINR(i.amount)}</td>
            </tr>
          ))}
          <tr className="font-semibold">
            <td className="py-1.5">Total income</td>
            <td className="py-1.5 text-right tabular">{formatINR(income)}</td>
          </tr>
        </tbody>
      </table>

      <h2 className="mb-1 text-sm font-semibold">Spending plan</h2>
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className={th}>Category</th>
            <th className={`${th} text-right`}>Amount</th>
            <th className={`${th} text-right`}>% of income</th>
          </tr>
        </thead>
        {guided ? (
          BUCKETS.map((bucket) => {
            const items = budget.categories.filter((c) => c.bucket === bucket)
            if (items.length === 0) return null
            return (
              <tbody key={bucket}>
                <tr>
                  <th colSpan={3} className="pb-0.5 pt-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-2">
                    {BUCKET_LABELS[bucket]}
                  </th>
                </tr>
                {rows(items)}
              </tbody>
            )
          })
        ) : (
          <tbody>{rows(budget.categories)}</tbody>
        )}
        <tbody>
          <tr className="font-semibold">
            <td className="py-1.5">Total planned</td>
            <td className="py-1.5 text-right tabular">{formatINR(planned)}</td>
            <td className="py-1.5 text-right tabular">{formatPct(pctOfIncome(planned, income))}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
