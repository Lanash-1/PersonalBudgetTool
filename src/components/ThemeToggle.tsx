import { Monitor, Moon, Sun } from 'lucide-react'
import { useBudgetStore } from '../store/budgetStore'
import type { Theme } from '../types'
import { iconBtn } from './ui'

const ORDER: Theme[] = ['system', 'light', 'dark']
const META: Record<Theme, { label: string; icon: typeof Sun }> = {
  system: { label: 'System', icon: Monitor },
  light: { label: 'Light', icon: Sun },
  dark: { label: 'Dark', icon: Moon },
}

/** Cycles System → Light → Dark. */
export function ThemeToggle() {
  const theme = useBudgetStore((s) => s.theme)
  const setTheme = useBudgetStore((s) => s.setTheme)
  const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length]
  const { label, icon: Icon } = META[theme]

  return (
    <button
      type="button"
      className={`${iconBtn} border border-line`}
      onClick={() => setTheme(next)}
      aria-label={`Theme: ${label}. Switch to ${META[next].label.toLowerCase()}.`}
      title={`Theme: ${label}`}
    >
      <Icon className="size-[18px]" aria-hidden="true" />
    </button>
  )
}
