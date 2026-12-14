import { useEffect } from 'react'
import { useBudgetStore } from '../store/budgetStore'

/** Keeps the `dark` class on <html> in sync with the chosen theme and, for "system", the OS setting. */
export function useApplyTheme() {
  const theme = useBudgetStore((s) => s.theme)

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && media.matches)
      document.documentElement.classList.toggle('dark', dark)
    }
    apply()
    if (theme !== 'system') return
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])
}
