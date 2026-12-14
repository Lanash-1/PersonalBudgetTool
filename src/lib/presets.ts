import type { BudgetData, Bucket, Category, IncomeSource } from '../types'
import { uid } from './uid'

export interface CategoryPreset {
  name: string
  icon: string
  bucket: Bucket
}

/** Common Indian household budget categories, grouped by 50/30/20 bucket. */
export const CATEGORY_PRESETS: CategoryPreset[] = [
  // Needs
  { name: 'Rent / Home-loan EMI', icon: 'home', bucket: 'needs' },
  { name: 'Groceries', icon: 'groceries', bucket: 'needs' },
  { name: 'Electricity & Water', icon: 'power', bucket: 'needs' },
  { name: 'Cooking gas', icon: 'gas', bucket: 'needs' },
  { name: 'Mobile & Internet', icon: 'phone', bucket: 'needs' },
  { name: 'Transport / Fuel', icon: 'car', bucket: 'needs' },
  { name: 'Insurance', icon: 'insurance', bucket: 'needs' },
  { name: 'School / Tuition fees', icon: 'school', bucket: 'needs' },
  { name: 'Medical', icon: 'medical', bucket: 'needs' },
  { name: 'Domestic help', icon: 'help', bucket: 'needs' },
  // Wants
  { name: 'Dining out', icon: 'dining', bucket: 'wants' },
  { name: 'Shopping', icon: 'shopping', bucket: 'wants' },
  { name: 'OTT / Subscriptions', icon: 'tv', bucket: 'wants' },
  { name: 'Entertainment', icon: 'movie', bucket: 'wants' },
  { name: 'Travel', icon: 'travel', bucket: 'wants' },
  { name: 'Personal care', icon: 'care', bucket: 'wants' },
  { name: 'Festivals & Gifts', icon: 'gift', bucket: 'wants' },
  // Savings
  { name: 'SIP / Mutual funds', icon: 'sip', bucket: 'savings' },
  { name: 'PPF / EPF', icon: 'ppf', bucket: 'savings' },
  { name: 'Emergency fund', icon: 'emergency', bucket: 'savings' },
  { name: 'RD / FD', icon: 'fd', bucket: 'savings' },
  { name: 'Loan prepayment', icon: 'prepay', bucket: 'savings' },
]

export const INCOME_SUGGESTIONS = [
  'Salary',
  'Spouse salary',
  'Rental income',
  'Freelance',
  'Business',
  'Interest / Dividends',
]

const STARTER_CATEGORY_NAMES = [
  'Rent / Home-loan EMI',
  'Groceries',
  'Electricity & Water',
  'Mobile & Internet',
  'Transport / Fuel',
  'Dining out',
  'Shopping',
  'OTT / Subscriptions',
  'SIP / Mutual funds',
  'Emergency fund',
]

export function categoryFromPreset(preset: CategoryPreset, amount = 0): Category {
  return { id: uid(), name: preset.name, icon: preset.icon, bucket: preset.bucket, amount }
}

function presetByName(name: string): CategoryPreset {
  const preset = CATEGORY_PRESETS.find((p) => p.name === name)
  if (!preset) throw new Error(`Unknown preset: ${name}`)
  return preset
}

/** What a first-time visitor sees: one Salary row and common categories at ₹0. */
export function starterBudget(): BudgetData {
  return {
    mode: 'guided',
    incomes: [{ id: uid(), name: 'Salary', amount: 0 }],
    categories: STARTER_CATEGORY_NAMES.map((name) => categoryFromPreset(presetByName(name))),
  }
}

/** A realistic two-earner household in a metro, for "Load example". */
export function exampleBudget(): BudgetData {
  const incomes: IncomeSource[] = [
    { id: uid(), name: 'Salary', amount: 85_000 },
    { id: uid(), name: 'Spouse salary', amount: 45_000 },
  ]
  const amounts: [string, number][] = [
    ['Rent / Home-loan EMI', 28_000],
    ['Groceries', 12_000],
    ['Electricity & Water', 3_000],
    ['Cooking gas', 1_100],
    ['Mobile & Internet', 1_500],
    ['Transport / Fuel', 6_000],
    ['Insurance', 4_000],
    ['School / Tuition fees', 8_000],
    ['Medical', 2_000],
    ['Domestic help', 4_000],
    ['Dining out', 5_000],
    ['Shopping', 6_000],
    ['OTT / Subscriptions', 1_000],
    ['Entertainment', 2_000],
    ['Personal care', 1_500],
    ['SIP / Mutual funds', 20_000],
    ['PPF / EPF', 5_000],
    ['Emergency fund', 8_000],
  ]
  return {
    mode: 'guided',
    incomes,
    categories: amounts.map(([name, amount]) => categoryFromPreset(presetByName(name), amount)),
  }
}
