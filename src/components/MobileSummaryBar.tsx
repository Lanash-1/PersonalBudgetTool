import { ChevronDown } from 'lucide-react'
import { useEffect, useState } from 'react'
import { balanceLabel, surplus, totalIncome } from '../lib/calc'
import { formatINR } from '../lib/format'
import { useBudget } from '../store/budgetStore'

/**
 * Phones only: a sticky bar showing the running balance, with a button that jumps
 * to the full summary. Hides itself while the summary is on screen.
 */
export function MobileSummaryBar() {
  const budget = useBudget()
  const [summaryVisible, setSummaryVisible] = useState(false)

  useEffect(() => {
    const target = document.getElementById('summary')
    if (!target || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setSummaryVisible(entry.isIntersecting), {
      rootMargin: '0px 0px -30% 0px',
    })
    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  const left = surplus(budget)
  const income = totalIncome(budget.incomes)
  const tone = left < 0 ? 'text-critical-ink' : left > 0 && budget.mode !== 'zeroBased' ? 'text-good-ink' : 'text-ink'

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur transition-transform duration-200 lg:hidden print:hidden ${
        summaryVisible ? 'translate-y-full' : 'translate-y-0'
      }`}
      aria-hidden={summaryVisible}
      inert={summaryVisible}
    >
      <div className="mx-auto flex max-w-xl items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-ink-2">
            {balanceLabel(budget)} · of {formatINR(income)} income
          </p>
          <p className={`truncate text-lg font-semibold ${tone}`}>
            {formatINR(left)}
          </p>
        </div>
        <a
          href="#summary"
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#1b64be] px-3.5 text-sm font-semibold text-white outline-none hover:bg-[#1757ac] focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          View summary <ChevronDown className="size-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}
