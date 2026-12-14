const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
})

const numberFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

/** ₹1,00,000 style. Negative values render as -₹5,000. */
export function formatINR(amount: number): string {
  return inrFormatter.format(Math.round(amount))
}

/** 1,00,000 style, no currency symbol (for inputs that show ₹ as a prefix). */
export function formatNumberIN(amount: number): string {
  return numberFormatter.format(Math.round(amount))
}

function trimDecimal(value: number): string {
  const rounded = Math.round(value * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}

/** Compact Indian notation: ₹950, ₹12.5K, ₹1.5L, ₹2.5Cr. */
export function compactINR(amount: number): string {
  const sign = amount < 0 ? '-' : ''
  const abs = Math.abs(Math.round(amount))
  if (abs < 1_000) return `${sign}₹${abs}`
  if (abs < 1_00_000) return `${sign}₹${trimDecimal(abs / 1_000)}K`
  if (abs < 1_00_00_000) return `${sign}₹${trimDecimal(abs / 1_00_000)}L`
  return `${sign}₹${trimDecimal(abs / 1_00_00_000)}Cr`
}

/** 33.3% / 50% / "—" when there is nothing to divide by. */
export function formatPct(pct: number | null): string {
  if (pct === null || !Number.isFinite(pct)) return '—'
  return `${trimDecimal(pct)}%`
}

/** Parse user-typed money: keeps digits only, so "1,00,000" and "₹ 5000" both work. */
export function parseMoney(input: string): number {
  const digits = input.replace(/[^\d]/g, '')
  if (!digits) return 0
  return Math.min(Number(digits), MAX_AMOUNT)
}

/** ₹9,99,99,99,999 (just under ₹1,000 crore) is a sensible ceiling for a monthly budget row. */
export const MAX_AMOUNT = 99_99_99_99_999
