'use server'

import { db } from '@/lib/db'
import { transactions } from '@/lib/db/schema'
import { eq, and, gte, lte, sql } from 'drizzle-orm'
import type { MonthlySummary, CategoryStat } from '@/lib/types/transaction'

// Get summary for a date range (income, expense, net, avgDailySpending)
export async function getMonthlySummary(
  startDate: Date,
  endDate: Date
): Promise<MonthlySummary> {
  try {
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime())
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
    const now = new Date()
    const elapsedDays = endDate > now
      ? Math.ceil(Math.abs(now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1
      : totalDays

    const results = await db
      .select({
        type: transactions.type,
        total: sql<string>`COALESCE(SUM(${transactions.amount}), 0)`,
      })
      .from(transactions)
      .where(
        and(
          gte(transactions.date, startDate),
          lte(transactions.date, endDate)
        )
      )
      .groupBy(transactions.type)

    const income = parseFloat(
      results.find((r) => r.type === 'income')?.total || '0'
    )
    const expense = parseFloat(
      results.find((r) => r.type === 'expense')?.total || '0'
    )

    // Get top expense category
    const topCategoryResult = await db
      .select({
        category: transactions.category,
        total: sql<string>`SUM(${transactions.amount})`,
      })
      .from(transactions)
      .where(
        and(
          eq(transactions.type, 'expense'),
          gte(transactions.date, startDate),
          lte(transactions.date, endDate)
        )
      )
      .groupBy(transactions.category)
      .orderBy(sql`SUM(${transactions.amount}) DESC`)
      .limit(1)

    return {
      income,
      expense,
      net: income - expense,
      avgDailySpending: elapsedDays > 0 ? expense / elapsedDays : 0,
      topCategory: topCategoryResult[0]?.category,
    }
  } catch (e) {
    console.error('Failed to get monthly summary:', e)
    return {
      income: 0,
      expense: 0,
      net: 0,
      avgDailySpending: 0,
    }
  }
}

// Get category breakdown for expenses
export async function getCategoryBreakdown(
  startDate: Date,
  endDate: Date
): Promise<CategoryStat[]> {
  try {
    const results = await db
      .select({
        category: transactions.category,
        amount: sql<string>`SUM(${transactions.amount})`,
        count: sql<number>`COUNT(*)::int`,
      })
      .from(transactions)
      .where(
        and(
          eq(transactions.type, 'expense'),
          gte(transactions.date, startDate),
          lte(transactions.date, endDate)
        )
      )
      .groupBy(transactions.category)
      .orderBy(sql`SUM(${transactions.amount}) DESC`)

    const total = results.reduce((sum, r) => sum + parseFloat(r.amount), 0)

    return results.map((r) => ({
      category: r.category,
      amount: parseFloat(r.amount),
      count: r.count,
      percentage: total > 0 ? Math.round((parseFloat(r.amount) / total) * 100) : 0,
    }))
  } catch (e) {
    console.error('Failed to get category breakdown:', e)
    return []
  }
}

// Get monthly trend (last N months)
export async function getMonthlyTrend(
  months: number = 6
): Promise<{ month: string; income: number; expense: number }[]> {
  try {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setMonth(startDate.getMonth() - months + 1)
    startDate.setDate(1)
    startDate.setHours(0, 0, 0, 0)

    const results = await db
      .select({
        year: sql<number>`EXTRACT(YEAR FROM ${transactions.date})::int`,
        month: sql<number>`EXTRACT(MONTH FROM ${transactions.date})::int`,
        type: transactions.type,
        total: sql<string>`SUM(${transactions.amount})`,
      })
      .from(transactions)
      .where(and(gte(transactions.date, startDate), lte(transactions.date, endDate)))
      .groupBy(
        sql`EXTRACT(YEAR FROM ${transactions.date})`,
        sql`EXTRACT(MONTH FROM ${transactions.date})`,
        transactions.type
      )
      .orderBy(
        sql`EXTRACT(YEAR FROM ${transactions.date})`,
        sql`EXTRACT(MONTH FROM ${transactions.date})`
      )

    // Transform to chart-friendly format
    const monthlyData = new Map<string, { income: number; expense: number }>()

    // Initialize all months with zeros
    for (let i = 0; i < months; i++) {
      const date = new Date()
      date.setMonth(date.getMonth() - (months - 1 - i))
      const key = date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0')
      monthlyData.set(key, { income: 0, expense: 0 })
    }

    // Fill in actual data
    results.forEach((r) => {
      const key = r.year + '-' + String(r.month).padStart(2, '0')
      const data = monthlyData.get(key)
      if (data) {
        data[r.type] = parseFloat(r.total)
      }
    })

    return Array.from(monthlyData.entries()).map(([month, data]) => ({
      month,
      ...data,
    }))
  } catch (e) {
    console.error('Failed to get monthly trend:', e)
    return []
  }
}
