import { SubPage } from '@/features/more/sub-page'
import { SimulationControls } from '@/features/more/simulation-controls'
import { SyncDetails } from '@/features/more/sync-details'

export const metadata = { title: 'Sync details · RestockWise prototype' }

export default function Page() {
  return (
    <SubPage title="Sync details">
      <SyncDetails />
      <div className="mt-6">
        <SimulationControls />
      </div>
    </SubPage>
  )
}
