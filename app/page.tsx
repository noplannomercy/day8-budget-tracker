import { Suspense } from 'react'
import { TransactionForm } from './components/transaction-form'
import { TransactionList } from './components/transaction-list'
import { StatsOverview } from './components/stats-overview'
import { ChartsSection } from './components/charts-section'
import { FilterBar } from './components/filter-bar'
import { getDateRange } from '@/lib/utils'
import type { DateRange, TransactionType } from '@/lib/types/transaction'

interface PageProps {
  searchParams: Promise<{
    range?: DateRange
    type?: TransactionType | 'all'
    category?: string
  }>
}

export default async function Home({ searchParams }: PageProps) {
  const params = await searchParams
  const dateRange = params.range || 'this-month'
  const { startDate, endDate } = getDateRange(dateRange)

  const dateLabels: Record<string, string> = {
    'this-month': '이번 달',
    'last-month': '지난 달',
    'last-3-months': '최근 3개월',
  }
  const dateLabel = dateLabels[dateRange] || '이번 달'

  // Build filter state from URL params
  const filters = {
    startDate,
    endDate,
    type: params.type || 'all',
    categories: params.category ? [params.category] : [],
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Budget Tracker</h1>
            <p className="text-gray-500 mt-1">개인 수입/지출 관리</p>
          </div>
          <TransactionForm />
        </header>

        {/* Stats Overview */}
        <section className="mb-8">
          <Suspense fallback={<StatsSkeleton />}>
            <StatsOverview startDate={startDate} endDate={endDate} label={dateLabel} />
          </Suspense>
        </section>

        {/* Filters */}
        <section className="mb-6">
          <FilterBar />
        </section>

        {/* Charts */}
        <section className="mb-8">
          <Suspense fallback={<ChartsSkeleton />}>
            <ChartsSection startDate={startDate} endDate={endDate} />
          </Suspense>
        </section>

        {/* Transaction List */}
        <section className="mt-8">
          <h2 className="text-xl font-semibold mb-4">최근 거래 내역</h2>
          <Suspense fallback={<TransactionListSkeleton />}>
            <TransactionList filters={filters} />
          </Suspense>
        </section>
      </div>
    </div>
  )
}

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-32 bg-gray-200 rounded-lg animate-pulse" />
      ))}
    </div>
  )
}

function ChartsSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="h-[380px] bg-gray-200 rounded-lg animate-pulse" />
      <div className="h-[380px] bg-gray-200 rounded-lg animate-pulse" />
    </div>
  )
}

function TransactionListSkeleton() {
  return (
    <div className="rounded-md border p-4 bg-white">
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
