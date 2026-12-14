import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { balanceLabel, pctOfIncome, savingsRate, surplus, totalIncome, totalPlanned } from '../lib/calc'
import { formatINR, formatPct } from '../lib/format'
import type { BudgetData } from '../types'

function Tile({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="rounded-xl bg-subtle px-3 py-2.5">
      <dt className="text-xs font-medium text-ink-2">{label}</dt>
      <dd className="mt-0.5 text-lg font-semibold leading-tight break-words sm:text-xl">{value}</dd>
      {sub && <dd className="mt-0.5 text-xs text-ink-2">{sub}</dd>}
    </div>
  )
}

export function KeyNumbers({ budget }: { budget: BudgetData }) {
  const income = totalIncome(budget.incomes)
  const planned = totalPlanned(budget.categories)
  const left = surplus(budget)
  const rate = savingsRate(budget)

  const BalanceIcon = left > 0 ? ArrowUpRight : left < 0 ? ArrowDownRight : null
  const balanceClass = left < 0 ? 'text-critical-ink' : left > 0 && budget.mode !== 'zeroBased' ? 'text-good-ink' : 'text-ink'

  return (
    <dl className="grid grid-cols-2 gap-2">
      <Tile label="Total income" value={formatINR(income)} />
      <Tile label="Total planned" value={formatINR(planned)} sub={income > 0 ? `${formatPct(pctOfIncome(planned, income))} of income` : undefined} />
      <Tile
        label={balanceLabel(budget)}
        value={
          <span className={`inline-flex items-center gap-1 ${balanceClass}`}>
            {BalanceIcon && <BalanceIcon className="size-4 shrink-0" aria-hidden="true" />}
            {formatINR(left)}
          </span>
        }
        sub={left < 0 ? 'Planned more than you earn' : income > 0 ? `${formatPct(pctOfIncome(left, income))} of income` : undefined}
      />
      <Tile label="Savings rate" value={formatPct(rate)} sub={income > 0 ? 'Savings + money left over' : 'Add income to calculate'} />
    </dl>
  )
}
