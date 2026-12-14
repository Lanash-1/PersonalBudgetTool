import { describe, expect, it } from 'vitest'
import type { BudgetData, Bucket, Category } from '../types'
import {
  balanceLabel,
  bucketTotals,
  guidedStatus,
  hasEnteredAmounts,
  pctOfIncome,
  rankedCategories,
  savingsRate,
  surplus,
  totalIncome,
  totalPlanned,
  zeroBasedState,
} from './calc'
import { exampleBudget } from './presets'

let n = 0
const cat = (bucket: Bucket, amount: number, name = `c${n}`): Category => ({ id: `c${n++}`, name, icon: 'tag', bucket, amount })
const budget = (income: number[], categories: Category[], mode: BudgetData['mode'] = 'guided'): BudgetData => ({
  mode,
  incomes: income.map((amount, i) => ({ id: `i${i}`, name: `Income ${i}`, amount })),
  categories,
})

describe('totals', () => {
  it('adds up multiple income sources and categories', () => {
    const b = budget([85000, 45000], [cat('needs', 30000), cat('wants', 10000)])
    expect(totalIncome(b.incomes)).toBe(130000)
    expect(totalPlanned(b.categories)).toBe(40000)
    expect(surplus(b)).toBe(90000)
  })

  it('reports a deficit as a negative surplus', () => {
    expect(surplus(budget([50000], [cat('needs', 60000)]))).toBe(-10000)
  })

  it('handles empty lists', () => {
    expect(totalIncome([])).toBe(0)
    expect(totalPlanned([])).toBe(0)
  })
})

describe('pctOfIncome', () => {
  it('returns null when income is zero', () => {
    expect(pctOfIncome(500, 0)).toBeNull()
  })
  it('computes a percentage', () => {
    expect(pctOfIncome(25000, 100000)).toBe(25)
  })
})

describe('bucketTotals', () => {
  it('groups by bucket', () => {
    expect(bucketTotals([cat('needs', 10), cat('needs', 5), cat('savings', 7)])).toEqual({ needs: 15, wants: 0, savings: 7 })
  })
})

describe('savingsRate', () => {
  it('counts savings categories plus any surplus', () => {
    // 20k savings + 30k unplanned out of 100k
    expect(savingsRate(budget([100000], [cat('needs', 50000), cat('savings', 20000)]))).toBe(50)
  })
  it('does not let a deficit reduce planned savings', () => {
    expect(savingsRate(budget([100000], [cat('needs', 100000), cat('savings', 10000)]))).toBe(10)
  })
  it('is null with no income', () => {
    expect(savingsRate(budget([], [cat('savings', 100)]))).toBeNull()
  })
})

describe('guidedStatus (50/30/20)', () => {
  it('flags needs and wants over their limit, and savings under its floor', () => {
    const rows = guidedStatus(budget([100000], [cat('needs', 55000), cat('wants', 30000), cat('savings', 15000)]))
    expect(rows.map((r) => [r.bucket, r.state])).toEqual([
      ['needs', 'over'],
      ['wants', 'onTrack'], // exactly at the 30% limit is fine
      ['savings', 'under'],
    ])
  })

  it('treats savings above 20% as on track', () => {
    const rows = guidedStatus(budget([100000], [cat('savings', 25000)]))
    expect(rows.find((r) => r.bucket === 'savings')?.state).toBe('onTrack')
  })

  it('reports noIncome instead of dividing by zero', () => {
    expect(guidedStatus(budget([0], [cat('needs', 100)])).every((r) => r.state === 'noIncome' && r.pct === null)).toBe(true)
  })

  it('matches the example budget', () => {
    const rows = guidedStatus(exampleBudget())
    expect(rows.map((r) => r.amount)).toEqual([69600, 15500, 33000])
    expect(rows.map((r) => r.state)).toEqual(['over', 'onTrack', 'onTrack'])
  })
})

describe('zeroBasedState', () => {
  it('is balanced at exactly ₹0 left', () => {
    expect(zeroBasedState(budget([1000], [cat('needs', 1000)]))).toBe('balanced')
  })
  it('detects unassigned and over-assigned money', () => {
    expect(zeroBasedState(budget([1000], [cat('needs', 400)]))).toBe('unassigned')
    expect(zeroBasedState(budget([1000], [cat('needs', 1400)]))).toBe('overAssigned')
  })
  it('asks for income first when everything is empty', () => {
    expect(zeroBasedState(budget([0], []))).toBe('noIncome')
  })
})

describe('balanceLabel', () => {
  it('names the balance by mode and sign', () => {
    expect(balanceLabel(budget([100], [cat('needs', 50)]))).toBe('Surplus')
    expect(balanceLabel(budget([100], [cat('needs', 150)]))).toBe('Deficit')
    expect(balanceLabel(budget([100], [], 'zeroBased'))).toBe('Left to assign')
  })
})

describe('rankedCategories', () => {
  it('drops zero rows and sorts largest first, keeping list order for ties', () => {
    const a = cat('needs', 100, 'a')
    const b = cat('needs', 0, 'b')
    const c = cat('wants', 300, 'c')
    const d = cat('wants', 100, 'd')
    expect(rankedCategories([a, b, c, d]).map((x) => x.name)).toEqual(['c', 'a', 'd'])
  })
})

describe('hasEnteredAmounts', () => {
  it('is false for a fresh budget and true once any amount is typed', () => {
    expect(hasEnteredAmounts(budget([0], [cat('needs', 0)]))).toBe(false)
    expect(hasEnteredAmounts(budget([0], [cat('needs', 1)]))).toBe(true)
  })
})
