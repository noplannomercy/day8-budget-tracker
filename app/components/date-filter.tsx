'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { DateRange } from '@/lib/types/transaction'

const DATE_RANGE_OPTIONS: { value: DateRange; label: string }[] = [
  { value: 'this-month', label: '이번 달' },
  { value: 'last-month', label: '지난 달' },
  { value: 'last-3-months', label: '최근 3개월' },
]

export function DateFilter() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentRange = (searchParams.get('range') as DateRange) || 'this-month'

  const handleChange = (value: DateRange) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('range', value)
    router.push(`?${params.toString()}`)
  }

  return (
    <Select value={currentRange} onValueChange={handleChange}>
      <SelectTrigger className="w-[140px]">
        <SelectValue placeholder="기간 선택" />
      </SelectTrigger>
      <SelectContent>
        {DATE_RANGE_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
