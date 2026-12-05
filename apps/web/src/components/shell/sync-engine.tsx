'use client'

import { useEffect, useRef } from 'react'
import { usePrototype } from '@/prototype/store'

/**
 * SIMULATED sync loop. When the simulated network is online and there are pending
 * operations, it marks them "syncing" for ~1.2s, then synced (or failed if the
 * "Simulate sync failure" switch is on). No network request is made.
 */
export function SyncEngine() {
  const network = usePrototype((s) => s.network)
  const pending = usePrototype((s) => s.ops.filter((o) => o.status === 'pending').length)
  const busy = useRef(false)

  useEffect(() => {
    if (network !== 'online' || pending === 0 || busy.current) return
    const start = window.setTimeout(() => {
      const ids = usePrototype.getState().beginSync()
      if (ids.length === 0) return
      busy.current = true
      window.setTimeout(() => {
        usePrototype.getState().completeSync(ids)
        busy.current = false
      }, 1200)
    }, 900)
    return () => window.clearTimeout(start)
  }, [network, pending])

  return null
}
