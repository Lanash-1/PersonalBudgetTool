import { guidedStatus, pctOfIncome, surplus, totalIncome, totalPlanned, zeroBasedState, type GuidedBucketStatus } from '../lib/calc'
import { formatINR, formatPct } from '../lib/format'
import { BUCKET_LABELS, type BudgetData } from '../types'
import { BUCKET_STYLES } from './bucketStyles'
import { StatusBadge, type StatusTone } from './StatusBadge'

/** Width of a meter fill, capped to the track. */
const widthPct = (pct: number | null) => `${Math.min(Math.max(pct ?? 0, 0), 100)}%`

/**
 * A horizontal meter on a 0–100% of income scale. The fill grows from the left
 * (square at the baseline, 4px rounded data end); an optional dashed reference line marks the target.
 */
function MeterTrack({ pct, fillClass, target, targetLabel }: { pct: number | null; fillClass: string; target?: number; targetLabel?: string }) {
  return (
    <div className="relative h-3 rounded-[4px] bg-track" aria-hidden="true">
      <div className={`h-full rounded-r-[4px] ${fillClass}`} style={{ width: widthPct(pct) }} />
      {target !== undefined && (
        <div className="absolute -inset-y-1" style={{ left: `${target}%` }}>
          <div className="h-full border-l-[1.5px] border-dashed border-ink-2" />
          {targetLabel && (
            <span className="absolute left-1/2 top-full mt-0.5 -translate-x-1/2 whitespace-nowrap text-[11px] text-ink-2">
              {targetLabel}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

function guidedMessage(row: GuidedBucketStatus, income: number): { tone: StatusTone; text: string } {
  const label = BUCKET_LABELS[row.bucket]
  if (row.state === 'noIncome') return { tone: 'info', text: 'Add income to compare' }
  const gapAmount = Math.abs(row.amount - (income * row.target) / 100)
  if (row.state === 'onTrack') {
    return { tone: 'good', text: row.bucket === 'savings' ? 'On track: at or above 20%' : `On track: within ${row.target}%` }
  }
  if (row.state === 'over') {
    return { tone: 'warning', text: `${label} is ${formatINR(gapAmount)} over the ${row.target}% guide` }
  }
  return { tone: 'warning', text: `Save ${formatINR(gapAmount)} more to reach 20%` }
}

export function GuidedPanel({ budget }: { budget: BudgetData }) {
  const income = totalIncome(budget.incomes)
  const rows = guidedStatus(budget)
  return (
    <div>
      <h3 className="text-sm font-semibold">50/30/20 check</h3>
      <p className="mb-4 text-xs text-ink-2">Each bar is that bucket’s share of your income. The dashed line is the target.</p>
      <ul className="space-y-6">
        {rows.map((row) => {
          const msg = guidedMessage(row, income)
          return (
            <li key={row.bucket}>
              <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
                <span className="flex items-center gap-2 font-medium">
                  <span aria-hidden="true" className={`size-2.5 rounded-sm ${BUCKET_STYLES[row.bucket].swatch}`} />
                  {BUCKET_LABELS[row.bucket]}
                </span>
                <span className="tabular text-ink-2">
                  <span className="font-semibold text-ink">{formatPct(row.pct)}</span> · {formatINR(row.amount)}
                </span>
              </div>
              <MeterTrack
                pct={row.pct}
                fillClass={BUCKET_STYLES[row.bucket].bar}
                target={row.target}
                targetLabel={`${row.target}%`}
              />
              <div className="mt-5">
                <StatusBadge tone={msg.tone}>{msg.text}</StatusBadge>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function CustomPanel({ budget }: { budget: BudgetData }) {
  const income = totalIncome(budget.incomes)
  const planned = totalPlanned(budget.categories)
  const left = surplus(budget)
  const pct = pctOfIncome(planned, income)
  const over = left < 0

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
        <h3 className="font-semibold">Income planned</h3>
        <span className="tabular text-ink-2">
          <span className="font-semibold text-ink">{formatPct(pct)}</span> of {formatINR(income)}
        </span>
      </div>
      <MeterTrack pct={pct} fillClass={over ? 'bg-critical' : 'bg-accent'} />
      <div className="mt-3">
        {income === 0 ? (
          <StatusBadge tone="info">Add your income to see how much is left.</StatusBadge>
        ) : over ? (
          <StatusBadge tone="critical">You’re planning {formatINR(-left)} more than you earn.</StatusBadge>
        ) : (
          <StatusBadge tone="good">{formatINR(left)} left over after your plan.</StatusBadge>
        )}
      </div>
    </div>
  )
}

export function ZeroBasedPanel({ budget }: { budget: BudgetData }) {
  const income = totalIncome(budget.incomes)
  const planned = totalPlanned(budget.categories)
  const left = surplus(budget)
  const state = zeroBasedState(budget)
  const pct = pctOfIncome(planned, income)

  const status: Record<typeof state, { tone: StatusTone; text: string }> = {
    noIncome: { tone: 'info', text: 'Add your income, then give every rupee a job.' },
    balanced: { tone: 'good', text: 'Every rupee has a job. Your budget is balanced.' },
    unassigned: { tone: 'warning', text: `${formatINR(left)} still needs a job. Assign it to a category.` },
    overAssigned: { tone: 'critical', text: `Over-assigned by ${formatINR(-left)}. Reduce some categories.` },
  }

  return (
    <div>
      <h3 className="text-sm font-semibold">Left to assign</h3>
      <p
        className={`mt-1 text-5xl font-semibold tracking-tight ${
          state === 'overAssigned' ? 'text-critical-ink' : state === 'balanced' ? 'text-good-ink' : 'text-ink'
        }`}
      >
        {formatINR(left)}
      </p>
      <p className="mb-3 mt-1 text-xs text-ink-2">Goal: ₹0. Income minus everything you’ve assigned.</p>
      <div className="mb-1.5 flex justify-between text-xs text-ink-2">
        <span>Assigned {formatINR(planned)}</span>
        <span className="tabular">{formatPct(pct)} of income</span>
      </div>
      <MeterTrack pct={pct} fillClass={state === 'overAssigned' ? 'bg-critical' : state === 'balanced' ? 'bg-good' : 'bg-accent'} />
      <div className="mt-3">
        <StatusBadge tone={status[state].tone}>{status[state].text}</StatusBadge>
      </div>
    </div>
  )
}
