import { Suspense } from 'react'
import { RestockScreen } from '@/features/restock/restock-screen'

export const metadata = { title: 'Restock · RestockWise prototype' }

export default function Page() {
  return (
    <Suspense>
      <RestockScreen />
    </Suspense>
  )
}
