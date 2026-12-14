import { useState } from 'react'
import { formatNumberIN, parseMoney } from '../lib/format'
import { input } from './ui'

interface MoneyInputProps {
  value: number
  onChange: (amount: number) => void
  /** Accessible name, e.g. "Amount for Groceries". */
  label: string
  id?: string
  autoFocus?: boolean
  className?: string
}

/**
 * Whole-rupee input with a ₹ prefix. Shows 1,00,000 grouping when not focused and
 * plain digits while editing. Anything that isn't a digit (including a minus sign)
 * is ignored, so amounts can never be negative.
 */
export function MoneyInput({ value, onChange, label, id, autoFocus, className = '' }: MoneyInputProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const display = draft ?? (value === 0 ? '' : formatNumberIN(value))

  return (
    <div className={`relative ${className}`}>
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-2">
        ₹
      </span>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label={label}
        placeholder="0"
        autoFocus={autoFocus}
        className={`${input} tabular w-full pl-7 text-right`}
        value={display}
        onFocus={() => setDraft(value === 0 ? '' : String(value))}
        onChange={(e) => {
          const amount = parseMoney(e.target.value)
          setDraft(e.target.value.replace(/[^\d]/g, '') === '' ? '' : String(amount))
          onChange(amount)
        }}
        onBlur={() => setDraft(null)}
      />
    </div>
  )
}
