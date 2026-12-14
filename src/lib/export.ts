import { BUCKETS, BUCKET_LABELS, type BudgetData, type Bucket, type Category, type IncomeSource, type Mode } from '../types'
import { pctOfIncome, savingsRate, surplus, totalIncome, totalPlanned } from './calc'
import { MAX_AMOUNT } from './format'
import { ICONS } from './icons'
import { uid } from './uid'

export const EXPORT_APP_ID = 'budget-calculator'
export const EXPORT_VERSION = 1
/** Imports larger than this are rejected before parsing. A real budget backup is a few KB. */
export const MAX_IMPORT_BYTES = 1_000_000
const MAX_ROWS = 200
const MAX_NAME_LENGTH = 60

// ---------- CSV ----------

/**
 * Quote a CSV field. Fields that a spreadsheet would treat as a formula
 * (starting with = + - @ tab or CR) get a leading apostrophe to block CSV injection.
 */
export function csvField(value: string | number): string {
  let text = String(value)
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`
  if (/[",\r\n]/.test(text)) text = `"${text.replace(/"/g, '""')}"`
  return text
}

function pctCell(amount: number, income: number): string {
  const pct = pctOfIncome(amount, income)
  return pct === null ? '' : pct.toFixed(1)
}

export function toCSV(budget: BudgetData): string {
  const income = totalIncome(budget.incomes)
  const rows: (string | number)[][] = [
    ['Section', 'Name', 'Bucket', 'Amount (INR)', '% of income'],
    ...budget.incomes.map((i) => ['Income', i.name, '', i.amount, pctCell(i.amount, income)]),
    ...budget.categories.map((c) => ['Expense', c.name, BUCKET_LABELS[c.bucket], c.amount, pctCell(c.amount, income)]),
    ['Total', 'Total income', '', income, ''],
    ['Total', 'Total planned', '', totalPlanned(budget.categories), pctCell(totalPlanned(budget.categories), income)],
    ['Total', surplus(budget) >= 0 ? 'Surplus' : 'Deficit', '', surplus(budget), pctCell(surplus(budget), income)],
    ['Total', 'Savings rate', '', '', savingsRate(budget)?.toFixed(1) ?? ''],
  ]
  // CRLF line endings and a BOM-free UTF-8 body open cleanly in Excel, Numbers and Google Sheets.
  return rows.map((row) => row.map(csvField).join(',')).join('\r\n') + '\r\n'
}

// ---------- JSON backup ----------

export interface BudgetExport extends BudgetData {
  app: typeof EXPORT_APP_ID
  version: typeof EXPORT_VERSION
  exportedAt: string
}

export function toJSON(budget: BudgetData, now = new Date()): string {
  const payload: BudgetExport = {
    app: EXPORT_APP_ID,
    version: EXPORT_VERSION,
    exportedAt: now.toISOString(),
    mode: budget.mode,
    incomes: budget.incomes,
    categories: budget.categories,
  }
  return JSON.stringify(payload, null, 2)
}

export type ImportResult = { ok: true; data: BudgetData } | { ok: false; error: string }

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const MODES: readonly Mode[] = ['guided', 'custom', 'zeroBased']

function cleanName(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback
  const trimmed = value.trim().slice(0, MAX_NAME_LENGTH)
  return trimmed || fallback
}

function cleanAmount(value: unknown, where: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new Error(`${where} has an invalid amount. Amounts must be numbers of ₹0 or more.`)
  }
  return Math.min(Math.round(value), MAX_AMOUNT)
}

/** Keep ids that are unique strings; replace missing or duplicate ones. */
function cleanId(value: unknown, seen: Set<string>): string {
  const id = typeof value === 'string' && value.length > 0 && value.length <= 64 && !seen.has(value) ? value : uid()
  seen.add(id)
  return id
}

/**
 * Validate an uploaded backup. Never throws: returns a friendly error instead,
 * so a bad file can't overwrite the user's current budget.
 */
export function parseBudgetImport(text: string): ImportResult {
  if (text.length > MAX_IMPORT_BYTES) return { ok: false, error: 'That file is too large to be a budget backup.' }
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, error: 'That file isn’t valid JSON. Choose a backup downloaded from Budget Calculator.' }
  }
  if (!isRecord(raw) || raw.app !== EXPORT_APP_ID) {
    return { ok: false, error: 'That file isn’t a Budget Calculator backup.' }
  }
  if (raw.version !== EXPORT_VERSION) {
    return { ok: false, error: 'This backup was made by a newer or unknown version of Budget Calculator.' }
  }
  if (!Array.isArray(raw.incomes) || !Array.isArray(raw.categories)) {
    return { ok: false, error: 'The backup is missing its income or category list.' }
  }
  if (raw.incomes.length > MAX_ROWS || raw.categories.length > MAX_ROWS) {
    return { ok: false, error: 'The backup has more rows than this app supports.' }
  }

  try {
    const seen = new Set<string>()
    const incomes: IncomeSource[] = raw.incomes.map((item, index) => {
      if (!isRecord(item)) throw new Error(`Income row ${index + 1} is not valid.`)
      return {
        id: cleanId(item.id, seen),
        name: cleanName(item.name, `Income ${index + 1}`),
        amount: cleanAmount(item.amount, `Income row ${index + 1}`),
      }
    })
    const categories: Category[] = raw.categories.map((item, index) => {
      if (!isRecord(item)) throw new Error(`Category row ${index + 1} is not valid.`)
      const bucket = BUCKETS.includes(item.bucket as Bucket) ? (item.bucket as Bucket) : 'wants'
      const icon = typeof item.icon === 'string' && Object.hasOwn(ICONS, item.icon) ? item.icon : 'tag'
      return {
        id: cleanId(item.id, seen),
        name: cleanName(item.name, `Category ${index + 1}`),
        icon,
        bucket,
        amount: cleanAmount(item.amount, `Category row ${index + 1}`),
      }
    })
    const mode = MODES.includes(raw.mode as Mode) ? (raw.mode as Mode) : 'guided'
    return { ok: true, data: { mode, incomes, categories } }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'The backup could not be read.' }
  }
}

// ---------- Browser download ----------

export function downloadFile(filename: string, contents: string, mimeType: string): void {
  const blob = new Blob([contents], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  // Give the browser a moment to start the download before revoking.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** e.g. budget-2026-12-14.csv (local date). */
export function datedFilename(extension: string, now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `budget-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.${extension}`
}
