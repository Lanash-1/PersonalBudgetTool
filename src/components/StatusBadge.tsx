import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

export type StatusTone = 'good' | 'warning' | 'critical' | 'info'

const TONES: Record<StatusTone, { icon: typeof CircleCheck; className: string }> = {
  good: { icon: CircleCheck, className: 'text-good-ink' },
  warning: { icon: CircleAlert, className: 'text-warn-ink' },
  critical: { icon: TriangleAlert, className: 'text-critical-ink' },
  info: { icon: Info, className: 'text-ink-2' },
}

/** Status is always icon + words, never colour alone. */
export function StatusBadge({ tone, children }: { tone: StatusTone; children: ReactNode }) {
  const { icon: Icon, className } = TONES[tone]
  return (
    <p className={`flex items-start gap-1.5 text-sm font-medium ${className}`}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}
