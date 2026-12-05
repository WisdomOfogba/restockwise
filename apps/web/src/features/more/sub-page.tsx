import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'

export function SubPage({ title, subtitle, children, wide }: { title: string; subtitle?: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={`mx-auto px-4 pt-2 pb-6 lg:px-8 lg:pt-8 ${wide ? 'max-w-xl md:max-w-3xl lg:max-w-4xl' : 'max-w-xl md:max-w-2xl'}`}>
      <Link href="/more" className="-ml-2 inline-flex h-12 items-center gap-1 rounded-md px-2 text-label-sm font-semibold text-link hover:bg-sunken">
        <ArrowLeft size={20} aria-hidden /> More
      </Link>
      <h1 className="mt-1 text-title-lg font-semibold text-fg">{title}</h1>
      {subtitle && <p className="mt-0.5 text-body-sm text-fg-2">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </div>
  )
}
