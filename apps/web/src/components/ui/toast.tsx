'use client'

import { CheckCircle2, CloudOff, Info } from 'lucide-react'
import { useEffect } from 'react'
import { create } from 'zustand'

export interface ToastData {
  id: number
  message: string
  detail?: string
  tone?: 'success' | 'offline' | 'info'
  actionLabel?: string
  onAction?: () => void
  duration?: number
}

interface ToastState {
  toast: ToastData | null
  show: (t: Omit<ToastData, 'id'>) => void
  dismiss: () => void
}

let counter = 0
export const useToast = create<ToastState>((set) => ({
  toast: null,
  show: (t) => set({ toast: { ...t, id: ++counter } }),
  dismiss: () => set({ toast: null }),
}))

/** Single toast at a time, above the bottom nav — COMPONENT_GUIDELINES §13. */
export function ToastHost() {
  const { toast, dismiss } = useToast()

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(dismiss, toast.duration ?? (toast.actionLabel ? 6000 : 3500))
    return () => window.clearTimeout(t)
  }, [toast, dismiss])

  const Icon = toast?.tone === 'offline' ? CloudOff : toast?.tone === 'info' ? Info : CheckCircle2
  const iconColour = toast?.tone === 'offline' ? 'text-ink-300' : toast?.tone === 'info' ? 'text-info-on-dark' : 'text-success-on-dark'

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(76px+env(safe-area-inset-bottom))] z-40 flex justify-center px-3 lg:bottom-6 lg:left-60"
    >
      {toast && (
        <div
          key={toast.id}
          role="status"
          className="rw-toast-in pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-md bg-ink-900 py-2 pr-2 pl-4 text-white shadow-lg"
        >
          <Icon size={20} className={iconColour} aria-hidden />
          <div className="min-w-0 flex-1 py-1">
            <p className="text-body-md font-medium">{toast.message}</p>
            {toast.detail && <p className="text-body-sm text-ink-300">{toast.detail}</p>}
          </div>
          {toast.actionLabel && (
            <button
              type="button"
              onClick={() => {
                toast.onAction?.()
                dismiss()
              }}
              className="h-10 rounded-md px-3 text-label-sm font-semibold text-petrol-200 hover:bg-white/10"
            >
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
