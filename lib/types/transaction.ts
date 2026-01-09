export type TransactionType = 'income' | 'expense'

export type DateRange = 'this-month' | 'last-month' | 'last-3-months' | 'custom'

export type FilterState = {
  dateRange: DateRange
  startDate?: Date
  endDate?: Date
  type?: TransactionType | 'all'
  categories: string[]
}

export type MonthlySummary = {
  income: number
  expense: number
  net: number
  avgDailySpending: number
  topCategory?: string
}

export type CategoryStat = {
  category: string
  amount: number
  percentage: number
  count: number
}

// Server Action result type for error handling
export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string }
