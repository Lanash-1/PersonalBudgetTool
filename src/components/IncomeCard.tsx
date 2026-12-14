import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { totalIncome } from '../lib/calc'
import { formatINR } from '../lib/format'
import { INCOME_SUGGESTIONS } from '../lib/presets'
import { useBudgetStore } from '../store/budgetStore'
import { MoneyInput } from './MoneyInput'
import { btn, card, iconBtn, input, sectionTitle } from './ui'

export function IncomeCard() {
  const incomes = useBudgetStore((s) => s.incomes)
  const addIncome = useBudgetStore((s) => s.addIncome)
  const updateIncome = useBudgetStore((s) => s.updateIncome)
  const removeIncome = useBudgetStore((s) => s.removeIncome)
  // Which field to focus after adding a row: a blank row focuses its name, a suggested one its amount.
  const [focusTarget, setFocusTarget] = useState<'name' | 'amount' | null>(null)

  const usedNames = new Set(incomes.map((i) => i.name.trim().toLowerCase()))
  const suggestions = INCOME_SUGGESTIONS.filter((name) => !usedNames.has(name.toLowerCase())).slice(0, 4)
  const lastId = incomes.at(-1)?.id

  return (
    <section aria-labelledby="income-title" className={card}>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="income-title" className={sectionTitle}>
          Monthly income
        </h2>
        <p className="text-sm text-ink-2">
          Total <span className="font-semibold text-ink">{formatINR(totalIncome(incomes))}</span>
        </p>
      </div>

      {incomes.length === 0 ? (
        <p className="rounded-lg bg-subtle px-3 py-4 text-center text-sm text-ink-2">
          No income added yet. Add your take-home pay to get started.
        </p>
      ) : (
        <ul className="space-y-2">
          {incomes.map((income, index) => {
            const isNew = income.id === lastId
            return (
              <li key={income.id} className="flex items-center gap-2">
                <input
                  type="text"
                  aria-label={`Income source ${index + 1} name`}
                  placeholder="e.g. Salary"
                  maxLength={60}
                  className={`${input} flex-1`}
                  value={income.name}
                  autoFocus={isNew && focusTarget === 'name'}
                  onChange={(e) => updateIncome(income.id, { name: e.target.value })}
                />
                <MoneyInput
                  className="w-36 shrink-0 sm:w-44"
                  label={`Monthly amount for ${income.name || `income source ${index + 1}`}`}
                  value={income.amount}
                  autoFocus={isNew && focusTarget === 'amount'}
                  onChange={(amount) => updateIncome(income.id, { amount })}
                />
                <button
                  type="button"
                  className={iconBtn}
                  aria-label={`Remove ${income.name || `income source ${index + 1}`}`}
                  title="Remove"
                  onClick={() => removeIncome(income.id)}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2 print:hidden">
        <button
          type="button"
          className={btn}
          onClick={() => {
            setFocusTarget('name')
            addIncome()
          }}
        >
          <Plus className="size-4" aria-hidden="true" /> Add income
        </button>
        {suggestions.map((name) => (
          <button
            key={name}
            type="button"
            className="h-8 rounded-full border border-dashed border-line px-3 text-sm text-ink-2 hover:border-accent hover:text-ink focus-visible:ring-2 focus-visible:ring-accent outline-none"
            onClick={() => {
              setFocusTarget('amount')
              addIncome(name)
            }}
          >
            + {name}
          </button>
        ))}
      </div>
    </section>
  )
}
