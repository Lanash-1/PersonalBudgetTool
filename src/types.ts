export type Mode = 'guided' | 'custom' | 'zeroBased'
export type Bucket = 'needs' | 'wants' | 'savings'
export type Theme = 'system' | 'light' | 'dark'

/** All amounts are whole rupees, >= 0. */
export interface IncomeSource {
  id: string
  name: string
  amount: number
}

export interface Category {
  id: string
  name: string
  /** Key into the icon map in `lib/icons.ts`. Unknown keys fall back to a tag icon. */
  icon: string
  bucket: Bucket
  amount: number
}

/** The budget itself: what gets saved, exported and imported. */
export interface BudgetData {
  mode: Mode
  incomes: IncomeSource[]
  categories: Category[]
}

export const BUCKETS: readonly Bucket[] = ['needs', 'wants', 'savings']

export const BUCKET_LABELS: Record<Bucket, string> = {
  needs: 'Needs',
  wants: 'Wants',
  savings: 'Savings',
}

export const MODE_LABELS: Record<Mode, string> = {
  guided: '50/30/20',
  custom: 'Custom',
  zeroBased: 'Zero-based',
}

export const MODE_DESCRIPTIONS: Record<Mode, string> = {
  guided: 'Split income into Needs (50%), Wants (30%) and Savings (20%), and see how your plan compares.',
  custom: 'List your own categories and amounts. No rules, just totals and what’s left over.',
  zeroBased: 'Give every rupee a job. Keep assigning until “Left to assign” reaches ₹0.',
}
