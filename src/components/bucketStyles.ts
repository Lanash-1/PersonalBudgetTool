import type { Bucket } from '../types'

/** Tailwind classes per bucket. Written out in full so Tailwind can find them. */
export const BUCKET_STYLES: Record<Bucket, { swatch: string; chip: string; bar: string }> = {
  needs: { swatch: 'bg-needs', chip: 'bg-needs/12 text-needs', bar: 'bg-needs' },
  wants: { swatch: 'bg-wants', chip: 'bg-wants/12 text-wants', bar: 'bg-wants' },
  savings: { swatch: 'bg-savings', chip: 'bg-savings/12 text-savings', bar: 'bg-savings' },
}

export const BUCKET_HINTS: Record<Bucket, string> = {
  needs: 'Essentials you must pay: housing, food, bills, EMIs, school fees.',
  wants: 'Nice-to-haves: eating out, shopping, subscriptions, trips.',
  savings: 'Investments, emergency fund and extra loan repayment.',
}
