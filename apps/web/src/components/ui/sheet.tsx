'use client'

import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/cn'
import { IconButton } from './button'

interface SheetProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  /** Desktop width of the centred dialog. */
  width?: 'md' | 'lg'
}

/**
 * Bottom sheet on phones, centred dialog from md up — COMPONENT_GUIDELINES §11.
 * Escape and backdrop close it; focus moves into the sheet and returns on close.
 */
export function Sheet({ open, onClose, title, description, children, footer, width = 'md' }: SheetProps) {
  const titleId = useId()
  const descId = useId()
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const panel = panelRef.current
    const first = panel?.querySelector<HTMLElement>('[data-autofocus]') ?? panel
    first?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
      if (e.key === 'Tab' && panel) {
        const focusables = panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), [href], select, textarea, [tabindex]:not([tabindex="-1"])',
        )
        if (focusables.length === 0) return
        const firstEl = focusables[0]!
        const lastEl = focusables[focusables.length - 1]!
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault()
          lastEl.focus()
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault()
          firstEl.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previous?.focus?.()
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6">
      <div className="rw-fade-in absolute inset-0 bg-ink-900/40" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={cn(
          'rw-sheet-in relative flex max-h-[92dvh] w-full flex-col rounded-t-lg bg-surface shadow-lg outline-none md:rounded-lg',
          width === 'lg' ? 'md:max-w-xl' : 'md:max-w-md',
        )}
      >
        <div className="mx-auto mt-2 h-1 w-9 rounded-full bg-ink-200 md:hidden" aria-hidden />
        <div className="flex items-start gap-2 px-4 pt-3 pb-2 md:px-6 md:pt-5">
          <div className="min-w-0 flex-1 pt-2">
            <h2 id={titleId} className="text-title-md font-semibold text-fg">
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-0.5 text-body-sm text-fg-2">
                {description}
              </p>
            )}
          </div>
          <IconButton label="Close" onClick={onClose} className="-mr-2">
            <X size={22} aria-hidden />
          </IconButton>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 md:px-6">{children}</div>
        {footer && <div className="safe-bottom border-t border-line-subtle px-4 pt-3 pb-3 md:px-6 md:pb-5">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
