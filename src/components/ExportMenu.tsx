import { ChevronDown, Download, FileJson, FileSpreadsheet, Printer, Upload } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { hasEnteredAmounts } from '../lib/calc'
import { MAX_IMPORT_BYTES, datedFilename, downloadFile, parseBudgetImport, toCSV, toJSON } from '../lib/export'
import { useBudget, useBudgetStore } from '../store/budgetStore'
import { useNoticeStore } from '../store/noticeStore'
import type { BudgetData } from '../types'
import { ConfirmDialog } from './ConfirmDialog'
import { btn } from './ui'

type ActionId = 'csv' | 'json' | 'restore' | 'print'

const ACTIONS: { id: ActionId; label: string; hint: string; icon: typeof Download }[] = [
  { id: 'csv', label: 'Download CSV', hint: 'Open in Excel or Google Sheets', icon: FileSpreadsheet },
  { id: 'json', label: 'Download backup', hint: 'JSON file you can restore later', icon: FileJson },
  { id: 'restore', label: 'Restore from backup…', hint: 'Load a backup JSON file', icon: Upload },
  { id: 'print', label: 'Print / Save as PDF', hint: 'Use your browser’s print dialog', icon: Printer },
]

export function ExportMenu() {
  const budget = useBudget()
  const replaceBudget = useBudgetStore((s) => s.replaceBudget)
  const showNotice = useNoticeStore((s) => s.show)
  const [open, setOpen] = useState(false)
  const [pendingImport, setPendingImport] = useState<BudgetData | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLUListElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  // Close on outside click.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (!menuRef.current?.contains(target) && !buttonRef.current?.contains(target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  // Move focus into the menu when it opens.
  useEffect(() => {
    if (open) menuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus()
  }, [open])

  const close = (returnFocus = true) => {
    setOpen(false)
    if (returnFocus) buttonRef.current?.focus()
  }

  const onMenuKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])
    const index = items.indexOf(document.activeElement as HTMLButtonElement)
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      items[(index + 1) % items.length]?.focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      items[(index - 1 + items.length) % items.length]?.focus()
    } else if (e.key === 'Home') {
      e.preventDefault()
      items[0]?.focus()
    } else if (e.key === 'End') {
      e.preventDefault()
      items.at(-1)?.focus()
    } else if (e.key === 'Tab') {
      setOpen(false)
    }
  }

  const runAction = (id: ActionId) => {
    if (id === 'csv') {
      downloadFile(datedFilename('csv'), toCSV(budget), 'text/csv;charset=utf-8')
      showNotice('CSV downloaded.')
    } else if (id === 'json') {
      downloadFile(datedFilename('json'), toJSON(budget), 'application/json')
      showNotice('Backup downloaded. Keep it somewhere safe.')
    } else if (id === 'restore') {
      fileRef.current?.click()
    } else {
      window.print()
    }
  }

  const onFileChosen = async (file: File | undefined) => {
    if (fileRef.current) fileRef.current.value = '' // allow choosing the same file again
    if (!file) return
    if (file.size > MAX_IMPORT_BYTES) {
      showNotice('That file is too large to be a budget backup.', 'error')
      return
    }
    const result = parseBudgetImport(await file.text())
    if (!result.ok) {
      showNotice(result.error, 'error')
      return
    }
    if (hasEnteredAmounts(budget)) {
      setPendingImport(result.data)
    } else {
      replaceBudget(result.data)
      showNotice('Backup restored.')
    }
  }

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        className={btn}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="export-menu"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault()
            setOpen(true)
          }
        }}
      >
        <Download className="size-4" aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">Export</span>
        <ChevronDown className="size-4 text-ink-2" aria-hidden="true" />
      </button>

      {open && (
        <ul
          ref={menuRef}
          id="export-menu"
          role="menu"
          aria-label="Export and backup"
          onKeyDown={onMenuKeyDown}
          className="absolute right-0 z-30 mt-2 w-64 rounded-xl border border-line bg-card p-1.5 shadow-xl"
        >
          {ACTIONS.map(({ id, label, hint, icon: Icon }) => (
            <li key={id} role="none">
              <button
                type="button"
                role="menuitem"
                tabIndex={-1}
                className="flex w-full items-start gap-3 rounded-lg px-2.5 py-2 text-left outline-none hover:bg-subtle focus:bg-subtle"
                onClick={() => {
                  // The file picker takes focus itself; everything else returns focus to the Export button.
                  close(id !== 'restore')
                  runAction(id)
                }}
              >
                <Icon className="mt-0.5 size-4 shrink-0 text-ink-2" aria-hidden="true" />
                <span>
                  <span className="block text-sm font-medium">{label}</span>
                  <span className="block text-xs text-ink-2">{hint}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <input
        ref={fileRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
        onChange={(e) => void onFileChosen(e.target.files?.[0])}
      />

      <ConfirmDialog
        open={pendingImport !== null}
        title="Replace your current budget?"
        description="Restoring this backup will replace the income and categories you have now. Download a backup first if you want to keep them."
        confirmLabel="Replace budget"
        tone="danger"
        onCancel={() => setPendingImport(null)}
        onConfirm={() => {
          if (pendingImport) replaceBudget(pendingImport)
          setPendingImport(null)
          showNotice('Backup restored.')
        }}
      />
    </div>
  )
}
