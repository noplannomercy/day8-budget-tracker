'use client'

import { Suspense } from 'react'
import { DateFilter } from './date-filter'
import { TypeFilter } from './type-filter'
import { CategoryFilter } from './category-filter'

export function FilterBar() {
  return (
    <div className="flex flex-wrap gap-3 items-center">
      <Suspense fallback={<FilterSkeleton />}>
        <DateFilter />
      </Suspense>
      <Suspense fallback={<FilterSkeleton />}>
        <TypeFilter />
      </Suspense>
      <Suspense fallback={<FilterSkeleton />}>
        <CategoryFilter />
      </Suspense>
    </div>
  )
}

function FilterSkeleton() {
  return <div className="h-10 w-32 bg-gray-200 rounded animate-pulse" />
}
