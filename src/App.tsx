import { IndianRupee, Lock } from 'lucide-react'
import { CategoriesCard } from './components/CategoriesCard'
import { ExportMenu } from './components/ExportMenu'
import { IncomeCard } from './components/IncomeCard'
import { MobileSummaryBar } from './components/MobileSummaryBar'
import { PrintReport } from './components/PrintReport'
import { SummaryPanel } from './components/SummaryPanel'
import { ThemeToggle } from './components/ThemeToggle'
import { Toast } from './components/Toast'
import { Toolbar } from './components/Toolbar'
import { useApplyTheme } from './hooks/useApplyTheme'

export default function App() {
  useApplyTheme()

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-3 focus:py-2 focus:shadow-lg"
      >
        Skip to budget
      </a>

      <header className="sticky top-0 z-20 border-b border-line bg-card/85 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-xl bg-[#1b64be] text-white">
            <IndianRupee className="size-5" strokeWidth={2.5} />
          </span>
          <div className="min-w-0">
            <h1 className="text-lg font-semibold leading-tight">Budget Calculator</h1>
            <p className="hidden text-xs text-ink-2 sm:block">Plan your monthly income and spending</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <ExportMenu />
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl space-y-6 px-4 pb-32 pt-6 lg:pb-12 print:p-0">
        <Toolbar />
        <PrintReport />
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] print:block">
          <div className="space-y-6 print:hidden">
            <IncomeCard />
            <CategoriesCard />
          </div>
          <aside id="summary" aria-label="Budget summary" className="scroll-mt-20 lg:sticky lg:top-20 lg:-m-2 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto lg:overscroll-contain lg:p-2 print:static print:max-h-none print:overflow-visible">
            <SummaryPanel />
          </aside>
        </div>
      </main>

      <footer className="border-t border-line py-6 text-center text-xs text-ink-2 print:hidden">
        <p className="inline-flex items-center gap-1.5">
          <Lock className="size-3.5" aria-hidden="true" />
          Your data stays in this browser. Nothing is uploaded.
        </p>
        <p className="mt-1">All amounts are monthly, in Indian Rupees (₹).</p>
      </footer>

      <MobileSummaryBar />
      <Toast />
    </div>
  )
}
