import { describe, expect, it } from 'vitest'
import type { BudgetData } from '../types'
import { csvField, datedFilename, parseBudgetImport, toCSV, toJSON } from './export'
import { exampleBudget } from './presets'

const sample: BudgetData = {
  mode: 'zeroBased',
  incomes: [{ id: 'i1', name: 'Salary', amount: 100000 }],
  categories: [
    { id: 'c1', name: 'Rent, maintenance', icon: 'home', bucket: 'needs', amount: 30000 },
    { id: 'c2', name: 'SIP', icon: 'sip', bucket: 'savings', amount: 20000 },
  ],
}

describe('csvField', () => {
  it('quotes commas, quotes and newlines', () => {
    expect(csvField('a,b')).toBe('"a,b"')
    expect(csvField('say "hi"')).toBe('"say ""hi"""')
    expect(csvField('line\nbreak')).toBe('"line\nbreak"')
  })

  it('neutralises spreadsheet formulas in text', () => {
    expect(csvField('=SUM(A1)')).toBe("'=SUM(A1)")
    expect(csvField('+91')).toBe("'+91")
    expect(csvField('@cmd')).toBe("'@cmd")
  })

  it('leaves numbers alone, including negatives', () => {
    expect(csvField(-5000)).toBe('-5000')
  })
})

describe('toCSV', () => {
  it('includes income, categories and totals', () => {
    const lines = toCSV(sample).trim().split('\r\n')
    expect(lines[0]).toBe('Section,Name,Bucket,Amount (INR),% of income')
    expect(lines).toContain('Income,Salary,,100000,100.0')
    expect(lines).toContain('Expense,"Rent, maintenance",Needs,30000,30.0')
    expect(lines).toContain('Total,Surplus,,50000,50.0')
    expect(lines).toContain('Total,Savings rate,,,70.0')
  })
})

describe('JSON backup round trip', () => {
  it('restores exactly what was exported', () => {
    const result = parseBudgetImport(toJSON(sample, new Date('2026-12-14T00:00:00Z')))
    expect(result).toEqual({ ok: true, data: sample })
  })

  it('round-trips the example budget', () => {
    const example = exampleBudget()
    const result = parseBudgetImport(toJSON(example))
    expect(result.ok && result.data).toEqual(example)
  })
})

describe('parseBudgetImport rejects bad files without throwing', () => {
  const wrap = (overrides: Record<string, unknown>) =>
    JSON.stringify({ app: 'budget-calculator', version: 1, mode: 'guided', incomes: [], categories: [], ...overrides })

  it.each([
    ['not JSON', '{oops'],
    ['another app', JSON.stringify({ app: 'something-else', version: 1 })],
    ['unknown version', wrap({ version: 99 })],
    ['missing lists', JSON.stringify({ app: 'budget-calculator', version: 1 })],
    ['negative amount', wrap({ incomes: [{ id: 'a', name: 'x', amount: -1 }] })],
    ['text amount', wrap({ categories: [{ id: 'a', name: 'x', bucket: 'needs', amount: '100' }] })],
    ['non-object row', wrap({ categories: ['nope'] })],
    ['too many rows', wrap({ categories: Array.from({ length: 201 }, () => ({ name: 'x', amount: 1 })) })],
  ])('%s', (_label, text) => {
    const result = parseBudgetImport(text)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error.length).toBeGreaterThan(0)
  })

  it('rejects oversized input', () => {
    expect(parseBudgetImport(' '.repeat(1_000_001)).ok).toBe(false)
  })
})

describe('parseBudgetImport repairs harmless problems', () => {
  it('fixes unknown icons, buckets and modes, duplicate ids, and long names', () => {
    const text = JSON.stringify({
      app: 'budget-calculator',
      version: 1,
      mode: 'weird',
      incomes: [{ id: 'dup', name: '  Salary  ', amount: 10.4 }],
      categories: [
        { id: 'dup', name: 'x'.repeat(100), icon: 'constructor', bucket: 'luxury', amount: 5 },
        { name: '', icon: 'home', bucket: 'needs', amount: 0 },
      ],
    })
    const result = parseBudgetImport(text)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const { mode, incomes, categories } = result.data
    expect(mode).toBe('guided')
    expect(incomes[0]).toMatchObject({ id: 'dup', name: 'Salary', amount: 10 })
    expect(categories[0].id).not.toBe('dup')
    expect(categories[0].name).toHaveLength(60)
    expect(categories[0].icon).toBe('tag')
    expect(categories[0].bucket).toBe('wants')
    expect(categories[1].name).toBe('Category 2')
    expect(categories[1].id).toBeTruthy()
  })
})

describe('datedFilename', () => {
  it('uses the local date', () => {
    expect(datedFilename('csv', new Date(2026, 11, 4))).toBe('budget-2026-12-04.csv')
  })
})
