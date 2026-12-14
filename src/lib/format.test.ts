import { describe, expect, it } from 'vitest'
import { MAX_AMOUNT, compactINR, formatINR, formatNumberIN, formatPct, parseMoney } from './format'

describe('formatINR', () => {
  it('uses Indian lakh/crore grouping', () => {
    expect(formatINR(100000)).toBe('₹1,00,000')
    expect(formatINR(12345678)).toBe('₹1,23,45,678')
    expect(formatINR(999)).toBe('₹999')
    expect(formatINR(0)).toBe('₹0')
  })

  it('shows negatives with a leading minus', () => {
    expect(formatINR(-5000)).toBe('-₹5,000')
  })

  it('rounds to whole rupees', () => {
    expect(formatINR(1499.6)).toBe('₹1,500')
  })
})

describe('formatNumberIN', () => {
  it('groups without a currency symbol', () => {
    expect(formatNumberIN(250000)).toBe('2,50,000')
  })
})

describe('compactINR', () => {
  it('uses K, L and Cr', () => {
    expect(compactINR(950)).toBe('₹950')
    expect(compactINR(12500)).toBe('₹12.5K')
    expect(compactINR(28000)).toBe('₹28K')
    expect(compactINR(150000)).toBe('₹1.5L')
    expect(compactINR(25000000)).toBe('₹2.5Cr')
    expect(compactINR(-150000)).toBe('-₹1.5L')
  })
})

describe('formatPct', () => {
  it('keeps one decimal only when needed', () => {
    expect(formatPct(50)).toBe('50%')
    expect(formatPct(33.333)).toBe('33.3%')
  })

  it('shows a dash when there is nothing to divide by', () => {
    expect(formatPct(null)).toBe('—')
    expect(formatPct(Number.NaN)).toBe('—')
  })
})

describe('parseMoney', () => {
  it('keeps digits only, so grouped and prefixed input works', () => {
    expect(parseMoney('1,00,000')).toBe(100000)
    expect(parseMoney('₹ 5000')).toBe(5000)
    expect(parseMoney('')).toBe(0)
    expect(parseMoney('abc')).toBe(0)
  })

  it('never returns a negative amount', () => {
    expect(parseMoney('-500')).toBe(500)
  })

  it('caps very large numbers', () => {
    expect(parseMoney('9'.repeat(30))).toBe(MAX_AMOUNT)
  })
})
