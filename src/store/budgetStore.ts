import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'
import { categoryFromPreset, exampleBudget, starterBudget, type CategoryPreset } from '../lib/presets'
import { EXPORT_APP_ID, EXPORT_VERSION, parseBudgetImport } from '../lib/export'
import { MAX_AMOUNT } from '../lib/format'
import { uid } from '../lib/uid'
import type { BudgetData, Bucket, Category, IncomeSource, Mode, Theme } from '../types'

export const STORAGE_KEY = 'budget-calculator:v1'
const THEMES: readonly Theme[] = ['system', 'light', 'dark']

interface BudgetStore extends BudgetData {
  theme: Theme
  setMode: (mode: Mode) => void
  setTheme: (theme: Theme) => void

  addIncome: (name?: string) => void
  updateIncome: (id: string, patch: Partial<Omit<IncomeSource, 'id'>>) => void
  removeIncome: (id: string) => void

  addPresetCategory: (preset: CategoryPreset) => void
  addCustomCategory: (name: string, bucket: Bucket) => void
  updateCategory: (id: string, patch: Partial<Omit<Category, 'id'>>) => void
  removeCategory: (id: string) => void

  loadExample: () => void
  reset: () => void
  replaceBudget: (data: BudgetData) => void
}

const clampAmount = (n: number) => (Number.isFinite(n) ? Math.min(Math.max(Math.round(n), 0), MAX_AMOUNT) : 0)

function sanitizePatch<T extends { amount?: number; name?: string }>(patch: T): T {
  const next = { ...patch }
  if (next.amount !== undefined) next.amount = clampAmount(next.amount)
  if (next.name !== undefined) next.name = next.name.slice(0, 60)
  return next
}

export const useBudgetStore = create<BudgetStore>()(
  persist(
    (set) => ({
      ...starterBudget(),
      theme: 'system',

      setMode: (mode) => set({ mode }),
      setTheme: (theme) => set({ theme }),

      addIncome: (name = '') =>
        set((s) => ({ incomes: [...s.incomes, { id: uid(), name, amount: 0 }] })),
      updateIncome: (id, patch) =>
        set((s) => ({ incomes: s.incomes.map((i) => (i.id === id ? { ...i, ...sanitizePatch(patch) } : i)) })),
      removeIncome: (id) => set((s) => ({ incomes: s.incomes.filter((i) => i.id !== id) })),

      addPresetCategory: (preset) => set((s) => ({ categories: [...s.categories, categoryFromPreset(preset)] })),
      addCustomCategory: (name, bucket) =>
        set((s) => ({
          categories: [...s.categories, { id: uid(), name: name.trim().slice(0, 60), icon: 'tag', bucket, amount: 0 }],
        })),
      updateCategory: (id, patch) =>
        set((s) => ({ categories: s.categories.map((c) => (c.id === id ? { ...c, ...sanitizePatch(patch) } : c)) })),
      removeCategory: (id) => set((s) => ({ categories: s.categories.filter((c) => c.id !== id) })),

      // Keep the user's chosen mode when loading the example or resetting.
      loadExample: () => set((s) => ({ ...exampleBudget(), mode: s.mode })),
      reset: () => set((s) => ({ ...starterBudget(), mode: s.mode })),
      replaceBudget: (data) => set({ mode: data.mode, incomes: data.incomes, categories: data.categories }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ mode: s.mode, incomes: s.incomes, categories: s.categories, theme: s.theme }),
      // Future schema changes go here, keyed on the stored version.
      migrate: (persisted) => persisted as BudgetData & { theme: Theme },
      // Saved data is user-editable (dev tools), so validate it like an import before trusting it.
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<BudgetData & { theme: Theme }>
        const theme = THEMES.includes(saved.theme as Theme) ? (saved.theme as Theme) : current.theme
        const result = parseBudgetImport(
          JSON.stringify({ app: EXPORT_APP_ID, version: EXPORT_VERSION, ...saved }),
        )
        return result.ok ? { ...current, ...result.data, theme } : { ...current, theme }
      },
    },
  ),
)

/** The budget data alone (what calculations and exports need). Shallow-compared so it doesn't re-render needlessly. */
export function useBudget(): BudgetData {
  return useBudgetStore(useShallow((s) => ({ mode: s.mode, incomes: s.incomes, categories: s.categories })))
}
