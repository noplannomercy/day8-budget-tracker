# Budget Tracker - Product Requirements Document

## Project Overview

**Name:** Budget Tracker  
**Type:** Personal Finance Management App  
**Target:** Individuals tracking income and expenses  
**Timeline:** Day 8 (90-120 minutes)  
**Level:** 2 (Medium)

---

## Tech Stack

**Framework & Language:**
- Next.js 14 (App Router)
- TypeScript
- React Server Components

**Database:**
- PostgreSQL (Docker)
- Drizzle ORM

**UI:**
- shadcn/ui (button, input, select, card, dialog, calendar, badge, table)
- Tailwind CSS
- Recharts (chart library)

**Structure:**
```
app/
├── actions/
│   ├── transactions.ts     (CRUD)
│   └── stats.ts           (통계)
├── components/
│   ├── transaction-form.tsx
│   ├── transaction-list.tsx
│   ├── stats-overview.tsx
│   ├── category-chart.tsx
│   └── date-filter.tsx
├── lib/
│   ├── db/
│   │   ├── index.ts       (Drizzle client)
│   │   └── schema.ts      (DB schema)
│   └── utils.ts
└── page.tsx

drizzle/
└── migrations/            (Auto-generated)

drizzle.config.ts         (Drizzle config)
```

---

## Features

### 1. Transaction Management

**Add Transaction:**
```
Type: Income / Expense
Amount: Number (positive)
Category: Select from predefined
Description: Text (optional)
Date: Date picker
```

**Transaction List:**
- Show recent 20 transactions
- Sort by date (newest first)
- Edit/Delete actions
- Filter by type/category/date range

**Categories:**

**Income:**
- 💰 급여 (Salary)
- 💼 사이드프로젝트 (Side Project)
- 📈 투자수익 (Investment)
- 🎁 기타 (Other)

**Expense:**
- 🍔 식비 (Food)
- 🚗 교통비 (Transportation)
- 🏠 주거비 (Housing)
- 🛍️ 쇼핑 (Shopping)
- 💊 건강/의료 (Health)
- 📚 교육 (Education)
- 🎮 오락 (Entertainment)
- 🔧 기타 (Other)

### 2. Dashboard

**Summary Cards:**
```
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│   Income     │ │   Expense    │ │   Balance    │
│   $5,000     │ │   $3,200     │ │  +$1,800     │
│   이번 달    │ │   이번 달    │ │   순 수익    │
└──────────────┘ └──────────────┘ └──────────────┘
```

**Charts:**
1. **Pie Chart:** Category breakdown (expenses)
2. **Bar Chart:** Monthly trend (income vs expense)

### 3. Filtering

**Date Range:**
- 이번 달 (default)
- 지난 달
- 최근 3개월
- 커스텀 범위 (date picker)

**Type Filter:**
- 전체
- 수입만
- 지출만

**Category Filter:**
- Multi-select dropdown

### 4. Statistics

**Monthly Summary:**
- Total income
- Total expense
- Net (income - expense)
- Average daily spending
- Top expense category

**Category Breakdown:**
- Each category amount
- Percentage of total
- Visual indicator (progress bar)

---

## Database Schema (Drizzle)

```typescript
// lib/db/schema.ts
import { pgTable, text, numeric, timestamp, uuid, pgEnum } from 'drizzle-orm/pg-core'

export const transactionTypeEnum = pgEnum('transaction_type', ['income', 'expense'])

export const transactions = pgTable('transactions', {
  id: uuid('id').defaultRandom().primaryKey(),
  type: transactionTypeEnum('type').notNull(),
  amount: numeric('amount', { precision: 10, scale: 2 }).notNull(),
  category: text('category').notNull(),
  description: text('description'),
  date: timestamp('date', { mode: 'date' }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export type Transaction = typeof transactions.$inferSelect
export type NewTransaction = typeof transactions.$inferInsert
```

**Indexes:**
```sql
CREATE INDEX idx_transactions_date ON transactions(date DESC);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_category ON transactions(category);
```

---

## TypeScript Types

```typescript
// types/transaction.ts
export type TransactionType = 'income' | 'expense'

export type Category = {
  income: '급여' | '사이드프로젝트' | '투자수익' | '기타'
  expense: '식비' | '교통비' | '주거비' | '쇼핑' | '건강/의료' | '교육' | '오락' | '기타'
}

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
  topCategory: string
}

export type CategoryStat = {
  category: string
  amount: number
  percentage: number
  count: number
}
```

---

## Server Actions

**File:** `app/actions/transactions.ts`

```typescript
'use server'

export async function createTransaction(data: NewTransaction) {
  // Validate
  // Insert to DB
  // Revalidate path
}

export async function getTransactions(filters: FilterState) {
  // Build query with filters
  // Return paginated results
}

export async function updateTransaction(id: string, data: Partial<NewTransaction>) {
  // Validate
  // Update DB
  // Revalidate
}

export async function deleteTransaction(id: string) {
  // Delete from DB
  // Revalidate
}
```

**File:** `app/actions/stats.ts`

```typescript
'use server'

export async function getMonthlySummary(year: number, month: number) {
  // Calculate income, expense, net
  // Return summary
}

export async function getCategoryBreakdown(dateRange: FilterState) {
  // Group by category
  // Calculate totals and percentages
}

export async function getMonthlyTrend(months: number) {
  // Get last N months data
  // Return income/expense by month
}
```

---

## Component Structure

### TransactionForm (Client Component)
```typescript
'use client'

export default function TransactionForm() {
  // State: type, amount, category, description, date
  // Form validation
  // Submit → Server Action
  // shadcn/ui: Dialog, Input, Select, Calendar, Button
}
```

### TransactionList (Server Component)
```typescript
export default async function TransactionList({ filters }: Props) {
  const transactions = await getTransactions(filters)
  
  return (
    <Table>
      {transactions.map(tx => (
        <TransactionItem key={tx.id} transaction={tx} />
      ))}
    </Table>
  )
}
```

### TransactionItem (Client Component)
```typescript
'use client'

export function TransactionItem({ transaction }: Props) {
  // Edit/Delete buttons
  // Optimistic updates
}
```

### StatsOverview (Server Component)
```typescript
export default async function StatsOverview({ dateRange }: Props) {
  const summary = await getMonthlySummary(...)
  
  return (
    <div className="grid grid-cols-3 gap-4">
      <Card>Income: {summary.income}</Card>
      <Card>Expense: {summary.expense}</Card>
      <Card>Balance: {summary.net}</Card>
    </div>
  )
}
```

### CategoryChart (Client Component)
```typescript
'use client'

import { PieChart, Pie } from 'recharts'

export function CategoryChart({ data }: Props) {
  // Recharts Pie Chart
  // Category breakdown
}
```

### MonthlyTrendChart (Client Component)
```typescript
'use client'

import { BarChart, Bar, XAxis, YAxis } from 'recharts'

export function MonthlyTrendChart({ data }: Props) {
  // Recharts Bar Chart
  // Income vs Expense by month
}
```

### DateFilter (Client Component)
```typescript
'use client'

export function DateFilter({ onChange }: Props) {
  // Date range selector
  // shadcn/ui: Select, Calendar
  // Update URL params or context
}
```

---

## Implementation Phases

### Phase 1: Database Setup (10 min)
- Create Drizzle schema (`lib/db/schema.ts`)
- Configure Drizzle (`drizzle.config.ts`)
- Run migration: `npx drizzle-kit generate && npx drizzle-kit push`
- Set up DB client (`lib/db/index.ts`)
- Test with Drizzle Studio

### Phase 2: Server Actions (15 min)
- `transactions.ts` CRUD actions
- `stats.ts` aggregation actions
- Type definitions
- Error handling
- Revalidation

### Phase 3: Transaction Management (25 min)
- TransactionForm (Dialog + Form)
- TransactionList (Table)
- TransactionItem (Edit/Delete)
- Category constants
- Date formatting utils

### Phase 4: Dashboard & Stats (25 min)
- StatsOverview cards
- CategoryChart (Pie)
- MonthlyTrendChart (Bar)
- Data aggregation
- Responsive layout

### Phase 5: Filtering & Polish (20 min)
- DateFilter component
- Type/Category filters
- URL state management
- Loading states
- Error boundaries
- Responsive design

### Phase 6: Testing & Refinement (15 min)
- Manual testing (add/edit/delete)
- Filter combinations
- Chart rendering
- Drizzle Studio verification
- Edge cases

---

## UI Layout

```
┌─────────────────────────────────────────────────────┐
│ Budget Tracker                    [+ Add Transaction]│
├─────────────────────────────────────────────────────┤
│                                                     │
│ ┌─────────┐ ┌─────────┐ ┌─────────┐              │
│ │ Income  │ │ Expense │ │ Balance │              │
│ │ $5,000  │ │ $3,200  │ │+$1,800  │              │
│ └─────────┘ └─────────┘ └─────────┘              │
│                                                     │
│ [이번 달 ▼] [전체 ▼] [카테고리 ▼]                │
│                                                     │
│ ┌─────────────────────┐ ┌─────────────────────┐  │
│ │ 📊 지출 by 카테고리 │ │ 📈 월별 추이        │  │
│ │                     │ │                     │  │
│ │   [Pie Chart]       │ │   [Bar Chart]       │  │
│ │                     │ │                     │  │
│ └─────────────────────┘ └─────────────────────┘  │
│                                                     │
│ Recent Transactions:                                │
│ ┌─────────────────────────────────────────────────┐│
│ │Date      │Type   │Category│Amount  │[Actions] ││
│ ├─────────────────────────────────────────────────┤│
│ │Jan 10    │Expense│식비    │-$50    │[✏️][🗑️] ││
│ │Jan 9     │Income │급여    │+$5000  │[✏️][🗑️] ││
│ └─────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────┘
```

---

## Critical Rules

**IMPORTANT:**
- Server Actions MUST have `'use server'`
- Client Components MUST have `'use client'`
- Drizzle queries ONLY in Server Components/Actions
- Amount MUST be positive (validation)
- Date MUST not be future
- Category MUST be from predefined list

**YOU MUST:**
- Use TypeScript strict mode
- Validate all inputs
- Handle Drizzle errors gracefully
- Revalidate after mutations
- Format currency properly (Intl.NumberFormat)
- Format dates consistently

**NEVER:**
- Query DB in Client Components
- Use `any` type
- Forget migrations
- Skip input validation
- Hardcode category lists

**ALWAYS:**
- Use Drizzle's typed queries
- Parameterize SQL (Drizzle handles this)
- Show loading states
- Handle edge cases (empty data, no transactions)
- Use Drizzle Studio for debugging

---

## Success Criteria

**Functional:**
- [ ] Add income/expense transactions
- [ ] Edit/delete transactions
- [ ] Filter by date/type/category
- [ ] Dashboard shows correct summary
- [ ] Charts render correctly
- [ ] Data persists (PostgreSQL)

**Non-Functional:**
- [ ] No TypeScript errors
- [ ] No console errors
- [ ] Responsive (mobile 320px+)
- [ ] Fast interactions (< 500ms)
- [ ] Drizzle Studio shows data correctly

**Database:**
- [ ] Migrations applied
- [ ] Indexes created
- [ ] Data integrity maintained

---

## Testing Checklist

**Transactions:**
- [ ] Add income transaction
- [ ] Add expense transaction
- [ ] Edit transaction
- [ ] Delete transaction
- [ ] Multiple transactions same day

**Filters:**
- [ ] This month filter
- [ ] Last month filter
- [ ] Custom date range
- [ ] Type filter (income/expense/all)
- [ ] Category filter

**Stats:**
- [ ] Summary cards accurate
- [ ] Pie chart shows percentages
- [ ] Bar chart shows trends
- [ ] No data state handled

**Edge Cases:**
- [ ] Zero transactions
- [ ] Very large amounts
- [ ] Very old dates
- [ ] Same category multiple times
- [ ] Special characters in description

---

## Recharts Setup

```bash
npm install recharts
```

**Example Usage:**
```typescript
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']

<ResponsiveContainer width="100%" height={300}>
  <PieChart>
    <Pie
      data={data}
      cx="50%"
      cy="50%"
      labelLine={false}
      label={renderLabel}
      outerRadius={80}
      fill="#8884d8"
      dataKey="value"
    >
      {data.map((entry, index) => (
        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
      ))}
    </Pie>
  </PieChart>
</ResponsiveContainer>
```

---

## Drizzle Commands

```bash
# Generate migration
npx drizzle-kit generate

# Apply migration
npx drizzle-kit push

# Open Drizzle Studio
npx drizzle-kit studio

# Introspect existing DB
npx drizzle-kit introspect
```

---

## File Checklist

```
day8-budget-tracker/
├── app/
│   ├── actions/
│   │   ├── transactions.ts         ✓
│   │   └── stats.ts               ✓
│   ├── components/
│   │   ├── transaction-form.tsx    ✓
│   │   ├── transaction-list.tsx    ✓
│   │   ├── transaction-item.tsx    ✓
│   │   ├── stats-overview.tsx      ✓
│   │   ├── category-chart.tsx      ✓
│   │   ├── monthly-trend-chart.tsx ✓
│   │   └── date-filter.tsx         ✓
│   ├── lib/
│   │   ├── db/
│   │   │   ├── index.ts            ✓
│   │   │   └── schema.ts           ✓
│   │   ├── constants.ts            ✓ (categories)
│   │   └── utils.ts                ✓
│   ├── types/
│   │   └── transaction.ts          ✓
│   └── page.tsx                    ✓
├── drizzle/
│   └── migrations/                 ✓ (auto)
├── docker-compose.yml              ✓
├── drizzle.config.ts               ✓
├── .env                            ✓
├── docs/
│   ├── PRD.md                      ✓
│   ├── ARCHITECTURE.md             ⏳
│   └── DATABASE.md                 ⏳
└── CLAUDE.md                       ⏳
```