import { getCategoryBreakdown, getMonthlyTrend } from '@/app/actions/stats'
import { CategoryChart } from './category-chart'
import { MonthlyTrendChart } from './monthly-trend-chart'

interface ChartsSectionProps {
  startDate: Date
  endDate: Date
}

export async function ChartsSection({ startDate, endDate }: ChartsSectionProps) {
  const [categoryData, trendData] = await Promise.all([
    getCategoryBreakdown(startDate, endDate),
    getMonthlyTrend(6),
  ])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <CategoryChart data={categoryData} />
      <MonthlyTrendChart data={trendData} />
    </div>
  )
}
