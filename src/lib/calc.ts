import type { BudgetData, Bucket, Category, IncomeSource } from '../types'

/** The 50/30/20 rule, as % of total income. */
export const GUIDED_TARGETS: Record<Bucket, number> = { needs: 50, wants: 30, savings: 20 }

const sum = (values: number[]) => values.reduce((acc, v) => acc + v, 0)

export function totalIncome(incomes: IncomeSource[]): number {
  return sum(incomes.map((i) => i.amount))
}

export function totalPlanned(categories: Category[]): number {
  return sum(categories.map((c) => c.amount))
}

/** Income minus planned spending. Negative means a deficit (planned more than earned). */
export function surplus(budget: Pick<BudgetData, 'incomes' | 'categories'>): number {
  return totalIncome(budget.incomes) - totalPlanned(budget.categories)
}

/** Percent of income, or null when income is zero (nothing to divide by). */
export function pctOfIncome(amount: number, income: number): number | null {
  if (income <= 0) return null
  return (amount / income) * 100
}

export function bucketTotals(categories: Category[]): Record<Bucket, number> {
  const totals: Record<Bucket, number> = { needs: 0, wants: 0, savings: 0 }
  for (const c of categories) totals[c.bucket] += c.amount
  return totals
}

/**
 * Share of income that is saved: money planned into Savings categories plus any
 * unplanned surplus. A deficit does not reduce it below the planned savings.
 */
export function savingsRate(budget: Pick<BudgetData, 'incomes' | 'categories'>): number | null {
  const income = totalIncome(budget.incomes)
  const saved = bucketTotals(budget.categories).savings + Math.max(surplus(budget), 0)
  return pctOfIncome(saved, income)
}

export type GuidedState = 'onTrack' | 'over' | 'under' | 'noIncome'

export interface GuidedBucketStatus {
  bucket: Bucket
  amount: number
  pct: number | null
  target: number
  state: GuidedState
}

/**
 * How each bucket compares with 50/30/20. Needs and Wants are limits (staying at or
 * below target is on track); Savings is a floor (at or above target is on track).
 */
export function guidedStatus(budget: Pick<BudgetData, 'incomes' | 'categories'>): GuidedBucketStatus[] {
  const income = totalIncome(budget.incomes)
  const totals = bucketTotals(budget.categories)
  return (Object.keys(GUIDED_TARGETS) as Bucket[]).map((bucket) => {
    const target = GUIDED_TARGETS[bucket]
    const pct = pctOfIncome(totals[bucket], income)
    let state: GuidedState
    if (pct === null) state = 'noIncome'
    else if (bucket === 'savings') state = pct >= target ? 'onTrack' : 'under'
    else state = pct <= target ? 'onTrack' : 'over'
    return { bucket, amount: totals[bucket], pct, target, state }
  })
}

export type ZeroBasedState = 'balanced' | 'unassigned' | 'overAssigned' | 'noIncome'

/** Zero-based budgeting: every rupee gets a job, so the goal is ₹0 left to assign. */
export function zeroBasedState(budget: Pick<BudgetData, 'incomes' | 'categories'>): ZeroBasedState {
  const income = totalIncome(budget.incomes)
  const left = surplus(budget)
  if (income <= 0 && left === 0) return 'noIncome'
  if (left === 0) return 'balanced'
  return left > 0 ? 'unassigned' : 'overAssigned'
}

/** True once the user has typed any amount, i.e. there is something worth confirming before overwriting. */
export function hasEnteredAmounts(budget: Pick<BudgetData, 'incomes' | 'categories'>): boolean {
  return budget.incomes.some((i) => i.amount > 0) || budget.categories.some((c) => c.amount > 0)
}

/** Categories with an amount, largest first (ties keep their list order). */
export function rankedCategories(categories: Category[]): Category[] {
  return categories
    .map((c, index) => ({ c, index }))
    .filter(({ c }) => c.amount > 0)
    .sort((a, b) => b.c.amount - a.c.amount || a.index - b.index)
    .map(({ c }) => c)
}

/** Label for the income-minus-planned figure. Zero-based budgeting calls it "Left to assign". */
export function balanceLabel(budget: BudgetData): string {
  if (budget.mode === 'zeroBased') return 'Left to assign'
  return surplus(budget) < 0 ? 'Deficit' : 'Surplus'
}
