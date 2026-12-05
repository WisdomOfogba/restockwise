import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  children?: ReactNode
  action?: ReactNode
}

/** Empty state — COMPONENT_GUIDELINES §15: icon, title, one sentence, one action. */
export function EmptyState({ icon: Icon, title, children, action }: EmptyStateProps) {
  return (
    <div className="mx-auto flex max-w-80 flex-col items-center px-4 py-10 text-center">
      <Icon size={32} absoluteStrokeWidth strokeWidth={2} className="text-fg-3" aria-hidden />
      <h3 className="mt-3 text-title-sm font-semibold text-fg">{title}</h3>
      {children && <p className="mt-1 text-body-md text-fg-2">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
