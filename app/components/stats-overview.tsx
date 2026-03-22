import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getMonthlySummary } from '@/app/actions/stats'
import { formatCurrency } from '@/lib/utils'

interface StatsOverviewProps {
  startDate: Date
  endDate: Date
  label: string
}

export async function StatsOverview({ startDate, endDate, label }: StatsOverviewProps) {
  const summary = await getMonthlySummary(startDate, endDate)

  const stats = [
    {
      title: '수입',
      value: summary.income,
      icon: '💰',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: '지출',
      value: summary.expense,
      icon: '💸',
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    {
      title: '잔액',
      value: summary.net,
      icon: summary.net >= 0 ? '📈' : '📉',
      color: summary.net >= 0 ? 'text-blue-600' : 'text-orange-600',
      bgColor: summary.net >= 0 ? 'bg-blue-50' : 'bg-orange-50',
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {stats.map((stat) => (
        <Card key={stat.title} className={stat.bgColor}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {stat.title}
            </CardTitle>
            <span className="text-2xl">{stat.icon}</span>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stat.color}`}>
              {stat.title === '잔액' && stat.value > 0 && '+'}
              {formatCurrency(stat.value)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {label}
            </p>
          </CardContent>
        </Card>
      ))}

      {summary.topCategory && (
        <Card className="md:col-span-3 bg-gray-50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">일 평균 지출</p>
                <p className="text-xl font-semibold">
                  {formatCurrency(summary.avgDailySpending)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">최다 지출 카테고리</p>
                <p className="text-xl font-semibold">{summary.topCategory}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
