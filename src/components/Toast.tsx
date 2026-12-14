import { CircleCheck, TriangleAlert, X } from 'lucide-react'
import { useEffect } from 'react'
import { useNoticeStore } from '../store/noticeStore'

/** Short confirmation / error message. Errors stay until dismissed; successes fade after 4s. */
export function Toast() {
  const notice = useNoticeStore((s) => s.notice)
  const dismiss = useNoticeStore((s) => s.dismiss)

  useEffect(() => {
    if (!notice || notice.tone === 'error') return
    const timer = setTimeout(dismiss, 4000)
    return () => clearTimeout(timer)
  }, [notice, dismiss])

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-40 flex justify-center px-4 lg:bottom-6 print:hidden"
    >
      {notice && (
        <div
          key={notice.id}
          className={`pointer-events-auto flex max-w-md items-start gap-2 rounded-xl border px-4 py-3 text-sm shadow-xl ${
            notice.tone === 'error' ? 'border-critical/40 bg-card text-ink' : 'border-line bg-card text-ink'
          }`}
        >
          {notice.tone === 'error' ? (
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-critical-ink" aria-hidden="true" />
          ) : (
            <CircleCheck className="mt-0.5 size-4 shrink-0 text-good-ink" aria-hidden="true" />
          )}
          <span className="flex-1">{notice.message}</span>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss message"
            className="-mr-1 rounded p-0.5 text-ink-2 outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  )
}
