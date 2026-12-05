import { Suspense } from 'react'
import { StockScreen } from '@/features/stock/stock-screen'

export const metadata = { title: 'Stock · RestockWise prototype' }

export default function Page() {
  return (
    <Suspense>
      <StockScreen />
    </Suspense>
  )
}
