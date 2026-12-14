import { RotateCcw, WandSparkles } from 'lucide-react'
import { useState } from 'react'
import { hasEnteredAmounts } from '../lib/calc'
import { useBudget, useBudgetStore } from '../store/budgetStore'
import { useNoticeStore } from '../store/noticeStore'
import { ConfirmDialog } from './ConfirmDialog'
import { ModeSwitch } from './ModeSwitch'
import { btn, btnGhost } from './ui'

type Pending = 'example' | 'reset' | null

export function Toolbar() {
  const budget = useBudget()
  const loadExample = useBudgetStore((s) => s.loadExample)
  const reset = useBudgetStore((s) => s.reset)
  const showNotice = useNoticeStore((s) => s.show)
  const [pending, setPending] = useState<Pending>(null)

  const runExample = () => {
    loadExample()
    showNotice('Example budget loaded. Change any number to make it yours.')
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between print:hidden">
      <ModeSwitch />
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          className={btn}
          onClick={() => (hasEnteredAmounts(budget) ? setPending('example') : runExample())}
        >
          <WandSparkles className="size-4" aria-hidden="true" /> Load example
        </button>
        <button type="button" className={btnGhost} onClick={() => setPending('reset')}>
          <RotateCcw className="size-4" aria-hidden="true" /> Reset
        </button>
      </div>

      <ConfirmDialog
        open={pending === 'example'}
        title="Load the example budget?"
        description="This replaces your current income and categories with sample numbers."
        confirmLabel="Load example"
        onCancel={() => setPending(null)}
        onConfirm={() => {
          setPending(null)
          runExample()
        }}
      />
      <ConfirmDialog
        open={pending === 'reset'}
        title="Start over?"
        description="This clears all your income and categories and starts a fresh budget. It can’t be undone unless you’ve downloaded a backup."
        confirmLabel="Clear everything"
        tone="danger"
        onCancel={() => setPending(null)}
        onConfirm={() => {
          setPending(null)
          reset()
          showNotice('Budget cleared.')
        }}
      />
    </div>
  )
}
