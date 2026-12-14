import { Check, Plus } from 'lucide-react'
import { useState } from 'react'
import { CATEGORY_PRESETS } from '../lib/presets'
import { useBudgetStore } from '../store/budgetStore'
import { BUCKETS, BUCKET_LABELS, type Bucket } from '../types'
import { BUCKET_HINTS, BUCKET_STYLES } from './bucketStyles'
import { CategoryIcon } from './CategoryIcon'
import { Dialog } from './Dialog'
import { btn, btnPrimary, input, select } from './ui'

interface AddCategoryDialogProps {
  open: boolean
  onClose: () => void
}

export function AddCategoryDialog({ open, onClose }: AddCategoryDialogProps) {
  const categories = useBudgetStore((s) => s.categories)
  const mode = useBudgetStore((s) => s.mode)
  const addPresetCategory = useBudgetStore((s) => s.addPresetCategory)
  const addCustomCategory = useBudgetStore((s) => s.addCustomCategory)
  const [customName, setCustomName] = useState('')
  const [customBucket, setCustomBucket] = useState<Bucket>('wants')

  const usedNames = new Set(categories.map((c) => c.name.trim().toLowerCase()))
  const showBuckets = mode === 'guided'

  const submitCustom = () => {
    const name = customName.trim()
    if (!name) return
    addCustomCategory(name, showBuckets ? customBucket : 'wants')
    setCustomName('')
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title="Add categories"
      description="Tap a common category to add it, or create your own."
      footer={
        <button type="button" className={btnPrimary} onClick={onClose}>
          Done
        </button>
      }
    >
      <div className="space-y-5">
        {BUCKETS.map((bucket) => {
          const presets = CATEGORY_PRESETS.filter((p) => p.bucket === bucket)
          return (
            <section key={bucket} aria-labelledby={`preset-${bucket}`}>
              <h3 id={`preset-${bucket}`} className="flex items-center gap-2 text-sm font-semibold">
                <span aria-hidden="true" className={`size-2.5 rounded-sm ${BUCKET_STYLES[bucket].swatch}`} />
                {BUCKET_LABELS[bucket]}
              </h3>
              <p className="mb-2 mt-0.5 text-xs text-ink-2">{BUCKET_HINTS[bucket]}</p>
              <ul className="flex flex-wrap gap-2">
                {presets.map((preset) => {
                  const added = usedNames.has(preset.name.toLowerCase())
                  return (
                    <li key={preset.name}>
                      <button
                        type="button"
                        disabled={added}
                        onClick={() => addPresetCategory(preset)}
                        className="inline-flex h-9 items-center gap-2 rounded-full border border-line bg-card pl-1.5 pr-3 text-sm outline-none hover:border-accent hover:bg-subtle focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-default disabled:border-transparent disabled:bg-subtle disabled:text-ink-2"
                      >
                        <span
                          aria-hidden="true"
                          className={`flex size-6 items-center justify-center rounded-full ${BUCKET_STYLES[bucket].chip}`}
                        >
                          <CategoryIcon name={preset.icon} className="size-3.5" />
                        </span>
                        {preset.name}
                        {added ? (
                          <Check className="size-4 text-good-ink" aria-label="added" />
                        ) : (
                          <Plus className="size-4 text-ink-2" aria-hidden="true" />
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}

        <form
          className="rounded-xl border border-dashed border-line p-3"
          onSubmit={(e) => {
            e.preventDefault()
            submitCustom()
          }}
        >
          <h3 className="mb-2 text-sm font-semibold">Your own category</h3>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              aria-label="Custom category name"
              placeholder="e.g. Pet care, Parents' support"
              maxLength={60}
              className={`${input} flex-1 basis-48`}
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
            />
            {showBuckets && (
              <select
                aria-label="Bucket for custom category"
                className={`${select} w-32`}
                value={customBucket}
                onChange={(e) => setCustomBucket(e.target.value as Bucket)}
              >
                {BUCKETS.map((b) => (
                  <option key={b} value={b}>
                    {BUCKET_LABELS[b]}
                  </option>
                ))}
              </select>
            )}
            <button type="submit" className={`${btn} h-10`} disabled={!customName.trim()}>
              <Plus className="size-4" aria-hidden="true" /> Add
            </button>
          </div>
        </form>
      </div>
    </Dialog>
  )
}
