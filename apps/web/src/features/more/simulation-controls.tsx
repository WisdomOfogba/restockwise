'use client'

import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Sheet } from '@/components/ui/sheet'
import { SwitchRow } from '@/components/ui/switch'
import { useToast } from '@/components/ui/toast'
import { usePrototype } from '@/prototype/store'

export function SimulationControls() {
  const network = usePrototype((s) => s.network)
  const setNetwork = usePrototype((s) => s.setNetwork)
  const simulateFailure = usePrototype((s) => s.simulateFailure)
  const setSimulateFailure = usePrototype((s) => s.setSimulateFailure)
  const reset = usePrototype((s) => s.reset)
  const toast = useToast((s) => s.show)
  const [confirm, setConfirm] = useState(false)

  return (
    <section id="prototype" aria-labelledby="sim-title" className="scroll-mt-20">
      <h2 id="sim-title" className="text-label-sm font-semibold text-fg-2">
        Prototype simulation
      </h2>
      <p className="mt-0.5 text-caption text-fg-3">Demo controls. These are not part of the real app.</p>
      <div className="mt-2 divide-y divide-line-subtle overflow-hidden rounded-lg border border-dashed border-line-strong bg-surface">
        <SwitchRow
          checked={network === 'offline'}
          onChange={(v) => {
            setNetwork(v ? 'offline' : 'online')
            toast({ tone: v ? 'offline' : 'info', message: v ? 'Simulating offline' : 'Back online (simulated)' })
          }}
          label="Simulate offline"
          description="Keep selling. Changes are saved on this device and wait to sync until you switch this off."
        />
        <SwitchRow
          checked={simulateFailure}
          onChange={setSimulateFailure}
          label="Simulate sync failure"
          description="The next sync attempt fails so you can see the error and retry."
        />
        <div className="px-4 py-3">
          <Button variant="destructive-secondary" size="md" icon={<RotateCcw size={18} aria-hidden />} onClick={() => setConfirm(true)}>
            Reset sample data
          </Button>
        </div>
      </div>
      <Sheet
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Reset sample data?"
        description="Sales, stock changes and your restock list from this session will be replaced with the original sample shop."
        footer={
          <div className="flex gap-2">
            <Button variant="secondary" size="lg" block onClick={() => setConfirm(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="lg"
              block
              onClick={() => {
                reset()
                setConfirm(false)
                toast({ tone: 'info', message: 'Sample data reset' })
              }}
            >
              Reset
            </Button>
          </div>
        }
      >
        {null}
      </Sheet>
    </section>
  )
}
