import { Suspense } from 'react'
import { TransactionForm } from './components/transaction-form'
import { TransactionList } from './components/transaction-list'
import { getDateRange } from '@/lib/utils'

export default async function Home() {
  const { startDate, endDate } = getDateRange('this-month')

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Budget Tracker</h1>
            <p className="text-gray-500 mt-1">개인 수입/지출 관리</p>
          </div>
          <TransactionForm />
        </header>

        {/* Transaction List */}
        <section className="mt-8">
          <h2 className="text-xl font-semibold mb-4">최근 거래 내역</h2>
          <Suspense fallback={<TransactionListSkeleton />}>
            <TransactionList
              filters={{
                startDate,
                endDate,
              }}
            />
          </Suspense>
        </section>
      </div>
    </div>
  )
}

function TransactionListSkeleton() {
  return (
    <div className="rounded-md border p-4">
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 flex-1 bg-gray-200 rounded animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  )
}
