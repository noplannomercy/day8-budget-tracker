# Budget Tracker - Implementation Plan

**Total Time:** 90-120 minutes
**Difficulty:** Level 2 (Medium)

---

## ⚠️ Critical Notes (Review Findings)

### Next.js 15 Breaking Changes
- `searchParams`는 이제 Promise → `await searchParams` 필요
- `params`도 Promise → 비동기 처리 필수

### Drizzle Amount Type
- `numeric` 타입은 string으로 반환됨
- 계산 시 `parseFloat()` 필수, 표시 전 변환 필요

### Server Actions vs Query Functions
- **Mutation만** `'use server'` 사용 (create, update, delete)
- **Read 함수**는 일반 async 함수로 (Server Component에서 직접 호출)

### Recharts SSR Issue
- Recharts는 SSR 미지원 → `next/dynamic`으로 lazy import 필수
- `{ ssr: false }` 옵션 사용

---

## Phase 1: Database Setup (10 min)

### 1.1 Docker & PostgreSQL
- [ ] Start PostgreSQL container: `docker-compose -f docker/docker-compose.yml up -d`
- [ ] Verify container running: `docker ps | grep budget-postgres`
- [ ] Test connection: `docker exec -it budget-postgres psql -U budget -d budget_tracker -c '\l'`

### 1.2 Drizzle Configuration
- [ ] Create `drizzle.config.ts`:
  ```typescript
  import { defineConfig } from 'drizzle-kit'
  export default defineConfig({
    schema: './lib/db/schema.ts',
    out: './drizzle/migrations',
    dialect: 'postgresql',
    dbCredentials: { url: process.env.DATABASE_URL! },
  })
  ```
- [ ] Verify `.env` has `DATABASE_URL=postgresql://budget:budget123@localhost:5432/budget_tracker`

### 1.3 Database Schema
- [ ] Create `lib/db/schema.ts`:
  - [ ] Define `transactionTypeEnum` (income, expense)
  - [ ] Define `transactions` table (id, type, amount, category, description, date, createdAt)
  - [ ] **Add indexes** using `index()` on date, type, category
  - [ ] Export `Transaction` and `NewTransaction` types using `$inferSelect` / `$inferInsert`
  ```typescript
  // 인덱스 포함 예시
  import { pgTable, index } from 'drizzle-orm/pg-core'

  export const transactions = pgTable('transactions', {
    // ... columns
  }, (table) => [
    index('idx_transactions_date').on(table.date),
    index('idx_transactions_type').on(table.type),
  ])
  ```

### 1.4 Drizzle Client
- [ ] Create `lib/db/index.ts`:
  - [ ] Import `drizzle` from `drizzle-orm/postgres-js`
  - [ ] Import `postgres` from `postgres`
  - [ ] Initialize and export `db` client

### 1.5 Run Migrations
- [ ] Generate migration: `npx drizzle-kit generate`
- [ ] Apply migration: `npx drizzle-kit push`
- [ ] Verify in Drizzle Studio: `npx drizzle-kit studio`

### Test: Phase 1 Verification
- [ ] Drizzle Studio opens at `http://localhost:4983`
- [ ] `transactions` table visible with correct columns
- [ ] `transaction_type` enum shows income/expense values
- [ ] No TypeScript errors in schema files

---

## Phase 2: Server Actions (15 min)

### 2.1 Type Definitions
- [ ] Create `lib/types/transaction.ts`:
  - [ ] `TransactionType = 'income' | 'expense'`
  - [ ] `DateRange = 'this-month' | 'last-month' | 'last-3-months' | 'custom'`
  - [ ] `FilterState` (dateRange, startDate, endDate, type, categories)
  - [ ] `MonthlySummary` (income, expense, net, avgDailySpending, topCategory)
  - [ ] `CategoryStat` (category, amount, percentage, count)
  - [ ] **ActionResult 타입 추가** (Server Action 반환용):
  ```typescript
  export type ActionResult<T> =
    | { success: true; data: T }
    | { success: false; error: string }
  ```

### 2.2 Category Constants
- [ ] Create `lib/constants.ts`:
  - [ ] `INCOME_CATEGORIES`: ['급여', '사이드프로젝트', '투자수익', '기타']
  - [ ] `EXPENSE_CATEGORIES`: ['식비', '교통비', '주거비', '쇼핑', '건강/의료', '교육', '오락', '기타']
  - [ ] `CATEGORY_ICONS` map (emoji for each category)

### 2.3 Transaction Actions
- [ ] Create `app/actions/transactions.ts`:
  - [ ] **Mutations with `'use server'`:**
    - [ ] `createTransaction(data)` - validate, insert, revalidatePath, return `ActionResult`
    - [ ] `updateTransaction(id, data)` - validate, update, revalidatePath
    - [ ] `deleteTransaction(id)` - delete, revalidatePath
  - [ ] **Query functions (NO 'use server'):**
    - [ ] `getTransactions(filters)` - Server Component에서 직접 호출
  - [ ] **Validation 체크:**
    - [ ] amount > 0 (parseFloat 후 검증)
    - [ ] date <= today (미래 날짜 방지)
    - [ ] category in CATEGORIES (상수 검증)

### 2.4 Stats Actions
- [ ] Create `app/actions/stats.ts` with `'use server'`:
  - [ ] `getMonthlySummary(year: number, month: number)` - SUM grouped by type
  - [ ] `getCategoryBreakdown(startDate: Date, endDate: Date)` - GROUP BY category
  - [ ] `getMonthlyTrend(months: number)` - GROUP BY year/month

### 2.5 Utility Functions
- [ ] Update `lib/utils.ts`:
  - [ ] `formatCurrency(amount: number)` using `Intl.NumberFormat`
  - [ ] `formatDate(date: Date)` for display
  - [ ] `getDateRange(range: DateRange)` returns { startDate, endDate }

### Test: Phase 2 Verification
- [ ] Insert test transaction via Drizzle Studio
- [ ] Call `getTransactions({})` - returns data
- [ ] Call `getMonthlySummary()` - returns correct totals
- [ ] No TypeScript errors in action files

---

## Phase 3: Transaction Management (25 min)

### 3.1 TransactionForm Component
- [ ] Create `app/components/transaction-form.tsx` with `'use client'`:
  - [ ] State: type, amount, category, description, date, isOpen
  - [ ] shadcn/ui: Dialog, Input, Select, Calendar, Button
  - [ ] Form validation (amount > 0, date not future, category required)
  - [ ] Submit calls `createTransaction()` Server Action
  - [ ] Reset form and close dialog on success

### 3.2 TransactionList Component
- [ ] Create `app/components/transaction-list.tsx` (Server Component):
  - [ ] Props: filters (FilterState)
  - [ ] Fetch transactions using `getTransactions(filters)`
  - [ ] Render shadcn/ui Table with headers (Date, Type, Category, Amount, Actions)
  - [ ] Empty state: "No transactions yet" message

### 3.3 TransactionItem Component
- [ ] Create `app/components/transaction-item.tsx` with `'use client'`:
  - [ ] Props: transaction (Transaction)
  - [ ] Display: formatted date, type badge, category with icon, formatted amount
  - [ ] Edit button → opens TransactionForm in edit mode
  - [ ] Delete button → confirms and calls `deleteTransaction()`
  - [ ] Amount color: green for income, red for expense

### 3.4 Edit Transaction Flow
- [ ] Add `mode: 'create' | 'edit'` prop to TransactionForm
- [ ] Pass `initialData` prop for edit mode
- [ ] Update `updateTransaction()` call in edit mode

### Test: Phase 3 Verification
- [ ] Add income transaction → appears in list
- [ ] Add expense transaction → appears in list
- [ ] Edit transaction → changes reflected
- [ ] Delete transaction → removed from list
- [ ] Verify in Drizzle Studio after each operation
- [ ] Form validation prevents invalid submissions

---

## Phase 4: Dashboard & Stats (25 min)

### 4.1 StatsOverview Component
- [ ] Create `app/components/stats-overview.tsx` (Server Component):
  - [ ] Props: year, month (or use current date)
  - [ ] Fetch `getMonthlySummary(year, month)`
  - [ ] Three shadcn/ui Cards: Income, Expense, Balance
  - [ ] Format amounts with `formatCurrency()`
  - [ ] Balance color: green if positive, red if negative

### 4.2 Install Recharts
- [ ] Run: `npm install recharts`
- [ ] Verify in package.json
- [ ] **⚠️ SSR 이슈**: Recharts는 SSR 미지원, dynamic import 필요

### 4.3 CategoryChart Component
- [ ] Create `app/components/category-chart.tsx` with `'use client'`:
  - [ ] Props: data (CategoryStat[])
  - [ ] **Dynamic import 사용:**
  ```typescript
  import dynamic from 'next/dynamic'
  const PieChart = dynamic(
    () => import('recharts').then(mod => mod.PieChart),
    { ssr: false }
  )
  ```
  - [ ] Recharts: PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend
  - [ ] Color palette for categories
  - [ ] Labels show category name + percentage
  - [ ] Empty state if no data

### 4.4 MonthlyTrendChart Component
- [ ] Create `app/components/monthly-trend-chart.tsx` with `'use client'`:
  - [ ] Props: data ({ month, income, expense }[])
  - [ ] Recharts: BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer
  - [ ] Two bars: Income (green), Expense (red)
  - [ ] X-axis: month labels (e.g., "2026-01")
  - [ ] Empty state if no data

### 4.5 Dashboard Layout
- [ ] Update `app/page.tsx`:
  - [ ] Grid layout: stats cards (3 columns), charts (2 columns), transaction list
  - [ ] Fetch category breakdown and monthly trend data
  - [ ] Pass data to chart components
  - [ ] Add "+" button for TransactionForm

### Test: Phase 4 Verification
- [ ] Stats cards show correct totals
- [ ] Pie chart renders with expense breakdown
- [ ] Bar chart shows monthly income vs expense
- [ ] Charts update when transactions change
- [ ] Responsive layout works on mobile (320px)

---

## Phase 5: Filtering & Polish (20 min)

### 5.1 DateFilter Component
- [ ] Create `app/components/date-filter.tsx` with `'use client'`:
  - [ ] shadcn/ui Select for preset ranges (이번 달, 지난 달, 최근 3개월, 커스텀)
  - [ ] Calendar popup for custom date range
  - [ ] Update URL search params on change
  - [ ] Read initial value from URL

### 5.2 Type/Category Filters
- [ ] Add type filter (전체, 수입만, 지출만) to DateFilter or separate component
- [ ] Add category multi-select filter
- [ ] Update URL params for all filters

### 5.3 URL State Management
- [ ] Update `app/page.tsx` to read `searchParams`:
  - [ ] Parse dateRange, type, categories from URL
  - [ ] Convert to FilterState object
  - [ ] Pass filters to TransactionList and stats functions

### 5.4 Loading States
- [ ] Add Suspense boundaries around Server Components
- [ ] Create loading.tsx with skeleton UI
- [ ] Add loading state to TransactionForm submit button

### 5.5 Error Handling
- [ ] Add try/catch to all Server Actions
- [ ] Return proper error messages
- [ ] Display errors in UI (toast or inline)
- [ ] Add error.tsx for page-level errors

### 5.6 Responsive Design
- [ ] Stats cards: 3 columns desktop, 1 column mobile
- [ ] Charts: side-by-side desktop, stacked mobile
- [ ] Table: horizontal scroll on mobile
- [ ] Form dialog: full-width on mobile

### Test: Phase 5 Verification
- [ ] Filter by "이번 달" → shows only current month transactions
- [ ] Filter by type "수입만" → shows only income
- [ ] Filter by category → shows filtered results
- [ ] Custom date range works correctly
- [ ] URL reflects current filters (shareable)
- [ ] Back/forward navigation preserves filters

---

## Phase 6: Testing & Refinement (15 min)

### 6.1 CRUD Operations
- [ ] Add income transaction (급여, ₩5,000,000)
- [ ] Add expense transaction (식비, ₩50,000)
- [ ] Edit transaction amount
- [ ] Delete transaction
- [ ] Verify all operations in Drizzle Studio

### 6.2 Filter Combinations
- [ ] This month + income only
- [ ] Last month + all types
- [ ] Custom range + specific category
- [ ] Clear all filters

### 6.3 Chart Rendering
- [ ] Pie chart with multiple expense categories
- [ ] Bar chart with 6 months of data
- [ ] Charts with no data (empty state)
- [ ] Charts with single data point

### 6.4 Edge Cases
- [ ] Zero transactions → empty states shown
- [ ] Very large amounts (₩999,999,999) → formats correctly
- [ ] Very old dates → displays correctly
- [ ] Special characters in description → handles properly
- [ ] Rapid add/delete → no race conditions
- [ ] **추가 엣지케이스:**
  - [ ] 동시 수정 충돌 (같은 트랜잭션 동시 편집)
  - [ ] amount string→number 변환 오류 처리
  - [ ] 타임존 이슈 (서버 UTC vs 클라이언트 로컬)
  - [ ] 소수점 반올림 (0.1 + 0.2 !== 0.3)
  - [ ] 카테고리 '기타'가 income/expense 모두에 존재
  - [ ] 필터 조합 시 빈 결과 (empty state 표시)

### 6.5 Final Verification
- [ ] No TypeScript errors: `npm run build`
- [ ] No console errors in browser
- [ ] Responsive design: test at 320px, 768px, 1024px
- [ ] All interactions < 500ms response time
- [ ] Data persists after page refresh

---

## File Checklist

### Required Files
```
app/
├── actions/
│   ├── transactions.ts      [ ]
│   └── stats.ts             [ ]
├── components/
│   ├── transaction-form.tsx [ ]
│   ├── transaction-list.tsx [ ]
│   ├── transaction-item.tsx [ ]
│   ├── stats-overview.tsx   [ ]
│   ├── category-chart.tsx   [ ]
│   ├── monthly-trend-chart.tsx [ ]
│   └── date-filter.tsx      [ ]
├── page.tsx                 [ ]
├── loading.tsx              [ ]
└── error.tsx                [ ]

lib/
├── db/
│   ├── index.ts             [ ]
│   └── schema.ts            [ ]
├── types/
│   └── transaction.ts       [ ]
├── constants.ts             [ ]
└── utils.ts                 [ ]

drizzle.config.ts            [ ]
```

---

## Success Criteria

### Functional Requirements
- [ ] Add income/expense transactions
- [ ] Edit/delete transactions
- [ ] Filter by date/type/category
- [ ] Dashboard shows correct summary
- [ ] Pie chart: expense by category
- [ ] Bar chart: monthly income vs expense
- [ ] Data persists in PostgreSQL

### Non-Functional Requirements
- [ ] No TypeScript errors
- [ ] No console errors
- [ ] Responsive (320px mobile to 1920px desktop)
- [ ] Fast interactions (< 500ms)
- [ ] Clean, consistent UI

### Database Requirements
- [ ] Migrations applied
- [ ] Indexes created
- [ ] Data integrity maintained
- [ ] Drizzle Studio shows correct data

---

## Performance Considerations

### Database
- [ ] Connection pooling: postgres.js 기본 풀 사용 (max: 10)
- [ ] 인덱스 확인: `EXPLAIN ANALYZE` 쿼리 성능 검증
- [ ] Limit 20으로 페이지네이션 (무한 스크롤 고려)

### Frontend
- [ ] Recharts lazy load (dynamic import)
- [ ] Server Components 활용으로 JS 번들 최소화
- [ ] Suspense로 스트리밍 렌더링

### Caching
- [ ] Next.js 기본 캐싱 활용 (Server Components)
- [ ] `revalidatePath('/')` 후 자동 갱신
- [ ] 불필요한 revalidation 방지

---

## Quick Reference Commands

```bash
# Start development
docker-compose -f docker/docker-compose.yml up -d
npm run dev

# Database
npx drizzle-kit generate    # Generate migration
npx drizzle-kit push        # Apply migration
npx drizzle-kit studio      # Open Drizzle Studio

# Build check
npm run build               # Check for errors
```
