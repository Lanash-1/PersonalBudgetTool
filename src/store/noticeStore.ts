import { create } from 'zustand'

export type NoticeTone = 'success' | 'error'

interface Notice {
  id: number
  message: string
  tone: NoticeTone
}

interface NoticeStore {
  notice: Notice | null
  show: (message: string, tone?: NoticeTone) => void
  dismiss: () => void
}

let nextId = 1

/** One short-lived message at a time (e.g. "Backup restored", "That file isn't valid JSON"). */
export const useNoticeStore = create<NoticeStore>()((set) => ({
  notice: null,
  show: (message, tone = 'success') => set({ notice: { id: nextId++, message, tone } }),
  dismiss: () => set({ notice: null }),
}))
