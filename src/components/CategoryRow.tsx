import { Trash2 } from 'lucide-react'
import { useBudgetStore } from '../store/budgetStore'
import { BUCKETS, BUCKET_LABELS, type Bucket, type Category } from '../types'
import { BUCKET_STYLES } from './bucketStyles'
import { CategoryIcon } from './CategoryIcon'
import { MoneyInput } from './MoneyInput'
import { iconBtn, input, select } from './ui'

interface CategoryRowProps {
  category: Category
  showBucket: boolean
}

export function CategoryRow({ category, showBucket }: CategoryRowProps) {
  const updateCategory = useBudgetStore((s) => s.updateCategory)
  const removeCategory = useBudgetStore((s) => s.removeCategory)
  const displayName = category.name || 'this category'

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5">
      <span
        aria-hidden="true"
        className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${BUCKET_STYLES[category.bucket].chip}`}
      >
        <CategoryIcon name={category.icon} className="size-[18px]" />
      </span>
      <input
        type="text"
        aria-label="Category name"
        placeholder="Category name"
        maxLength={60}
        className={`${input} min-w-0 flex-1 basis-36`}
        value={category.name}
        onChange={(e) => updateCategory(category.id, { name: e.target.value })}
      />
      <div className="flex w-full items-center gap-2 pl-12 sm:w-auto sm:pl-0">
        {showBucket && (
          <select
            aria-label={`Bucket for ${displayName}`}
            className={`${select} w-28 shrink-0`}
            value={category.bucket}
            onChange={(e) => updateCategory(category.id, { bucket: e.target.value as Bucket })}
          >
            {BUCKETS.map((b) => (
              <option key={b} value={b}>
                {BUCKET_LABELS[b]}
              </option>
            ))}
          </select>
        )}
        <MoneyInput
          className="min-w-0 flex-1 sm:w-36 sm:flex-none"
          label={`Monthly amount for ${displayName}`}
          value={category.amount}
          onChange={(amount) => updateCategory(category.id, { amount })}
        />
        <button
          type="button"
          className={iconBtn}
          aria-label={`Remove ${displayName}`}
          title="Remove"
          onClick={() => removeCategory(category.id)}
        >
          <Trash2 className="size-4" aria-hidden="true" />
        </button>
      </div>
    </li>
  )
}
