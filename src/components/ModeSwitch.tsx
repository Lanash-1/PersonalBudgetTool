import { useBudgetStore } from '../store/budgetStore'
import { MODE_DESCRIPTIONS, MODE_LABELS, type Mode } from '../types'

const MODES: Mode[] = ['guided', 'custom', 'zeroBased']

/** Segmented control built from native radios, so arrow keys work out of the box. */
export function ModeSwitch() {
  const mode = useBudgetStore((s) => s.mode)
  const setMode = useBudgetStore((s) => s.setMode)

  return (
    <fieldset>
      <legend className="mb-1.5 text-xs font-medium uppercase tracking-wide text-ink-2">Budgeting method</legend>
      <div className="inline-flex w-full rounded-xl border border-line bg-card p-1 sm:w-auto">
        {MODES.map((m) => (
          <label
            key={m}
            className={`relative flex-1 cursor-pointer rounded-lg px-3 py-1.5 text-center text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent sm:flex-none sm:px-4 ${
              mode === m ? 'bg-[#1b64be] text-white shadow-sm' : 'text-ink-2 hover:bg-subtle hover:text-ink'
            }`}
          >
            <input
              type="radio"
              name="budget-mode"
              value={m}
              checked={mode === m}
              onChange={() => setMode(m)}
              className="sr-only"
            />
            {MODE_LABELS[m]}
          </label>
        ))}
      </div>
      <p className="mt-2 text-sm text-ink-2">{MODE_DESCRIPTIONS[mode]}</p>
    </fieldset>
  )
}
