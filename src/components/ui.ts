/** Shared Tailwind class strings so controls look the same everywhere. */

const focusRing =
  'outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card'

export const card = 'rounded-2xl border border-line bg-card p-4 shadow-sm sm:p-5 print:shadow-none print:break-inside-avoid'

export const btn = `inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-line bg-card px-3 text-sm font-medium text-ink hover:bg-subtle disabled:opacity-50 ${focusRing}`

export const btnPrimary = `inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#1b64be] px-3.5 text-sm font-semibold text-white hover:bg-[#1757ac] ${focusRing}`

export const btnDanger = `inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#c42b2c] px-3.5 text-sm font-semibold text-white hover:bg-[#a82223] ${focusRing}`

export const btnGhost = `inline-flex h-9 items-center justify-center gap-2 rounded-lg px-2.5 text-sm font-medium text-ink-2 hover:bg-subtle hover:text-ink ${focusRing}`

export const iconBtn = `inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-ink-2 hover:bg-subtle hover:text-ink ${focusRing}`

export const input =
  'h-10 min-w-0 rounded-lg border border-line bg-card px-3 text-[15px] text-ink placeholder:text-ink-2/70 outline-none transition-colors hover:border-ink-2/40 focus:border-accent focus:ring-2 focus:ring-accent/25'

export const select = `${input} appearance-none bg-[length:16px] bg-[right_0.6rem_center] bg-no-repeat pr-8 bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")]`

export const sectionTitle = 'text-base font-semibold text-ink'
