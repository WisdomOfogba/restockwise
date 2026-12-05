'use client'

import { formatNaira, formatNairaCompact } from '@/lib/format'

interface Day {
  label: string
  total: number
  today?: boolean
}

/**
 * Daily sales bars. Completed days are solid; today (partial) is a dashed outline labelled
 * "So far" so it is never read as a like-for-like comparison. Values are also in an accessible table.
 */
export function WeekChart({ days }: { days: Day[] }) {
  const max = Math.max(...days.map((d) => d.total), 1)
  const H = 112
  return (
    <figure>
      <div className="flex h-[148px] items-end gap-2" aria-hidden>
        {days.map((d) => {
          const h = Math.max(4, Math.round((d.total / max) * H))
          return (
            <div key={d.label} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
              <span className={`tabular text-micro ${d.today ? 'font-semibold text-fg' : 'text-fg-3'}`}>
                {formatNairaCompact(d.total)}
              </span>
              <div
                className={`w-full max-w-10 rounded-t-sm ${d.today ? 'border-2 border-b-0 border-dashed border-petrol-600 bg-petrol-50' : 'bg-petrol-200'}`}
                style={{ height: h }}
              />
            </div>
          )
        })}
      </div>
      <div className="mt-1.5 flex gap-2 border-t border-line pt-1.5" aria-hidden>
        {days.map((d) => (
          <span key={d.label} className={`flex-1 text-center text-micro ${d.today ? 'font-semibold text-fg' : 'text-fg-3'}`}>
            {d.today ? 'So far' : d.label}
          </span>
        ))}
      </div>
      <figcaption className="mt-2 text-caption text-fg-3">
        Today is still in progress, so its bar is not comparable with full days.
      </figcaption>
      <table className="sr-only">
        <caption>Sales for the last seven days</caption>
        <tbody>
          {days.map((d) => (
            <tr key={d.label}>
              <th scope="row">{d.today ? 'Today so far' : d.label}</th>
              <td>{formatNaira(d.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
