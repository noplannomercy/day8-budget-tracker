# Budget Tracker - Database Documentation

## Schema Design

### Overview

The Budget Tracker uses **PostgreSQL 16** with **Drizzle ORM** for type-safe database operations.

### ERD Diagram

```mermaid
erDiagram
    TRANSACTIONS {
        uuid id PK "Auto-generated UUID"
        transaction_type type "income | expense"
        numeric amount "Precision: 10, Scale: 2"
        text category "Category name"
        text description "Optional"
        timestamp date "Transaction date"
        timestamp created_at "Auto-generated"
    }
```

### Complete Drizzle Schema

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

// Type inference
export type Transaction = typeof transactions.$inferSelect
export type NewTransaction = typeof transactions.$inferInsert
```

---

## Transactions Table

### Field Details

| Field | PostgreSQL Type | Drizzle Definition | Constraints | Description |
|-------|-----------------|-------------------|-------------|-------------|
| `id` | `uuid` | `uuid('id')` | PK, `defaultRandom()` | Auto-generated unique identifier |
| `type` | `transaction_type` | `transactionTypeEnum('type')` | `notNull` | Transaction type (income/expense) |
| `amount` | `numeric(10,2)` | `numeric('amount', { precision: 10, scale: 2 })` | `notNull` | Amount with 2 decimal places |
| `category` | `text` | `text('category')` | `notNull` | Category name (Korean labels) |
| `description` | `text` | `text('description')` | nullable | Optional transaction description |
| `date` | `timestamp` | `timestamp('date', { mode: 'date' })` | `notNull` | Date of transaction |
| `createdAt` | `timestamp` | `timestamp('created_at')` | `defaultNow()`, `notNull` | Record creation timestamp |

### SQL DDL (Generated)

```sql
CREATE TYPE transaction_type AS ENUM ('income', 'expense');

CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type transaction_type NOT NULL,
  amount NUMERIC(10, 2) NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  date TIMESTAMP NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

---

## Indexes

### Index Definitions

```sql
-- Optimize date-based queries (most common: recent transactions)
CREATE INDEX idx_transactions_date ON transactions(date DESC);

-- Optimize type filtering (income vs expense)
CREATE INDEX idx_transactions_type ON transactions(type);

-- Optimize category aggregations
CREATE INDEX idx_transactions_category ON transactions(category);
```

### Index Strategy

| Index | Purpose | Optimizes |
|-------|---------|-----------|
| `idx_transactions_date` | Fast retrieval of recent transactions | `ORDER BY date DESC`, date range queries |
| `idx_transactions_type` | Quick type filtering | `WHERE type = 'income'` or `'expense'` |
| `idx_transactions_category` | Category-based aggregations | `GROUP BY category`, category filters |

---

## Enums

### transactionTypeEnum

```typescript
// Drizzle enum definition
export const transactionTypeEnum = pgEnum('transaction_type', ['income', 'expense'])
```

**Values:**
- `income`: Money received (급여, 사이드프로젝트, 투자수익, 기타)
- `expense`: Money spent (식비, 교통비, 주거비, 쇼핑, 건강/의료, 교육, 오락, 기타)

**Usage in Schema:**
```typescript
type: transactionTypeEnum('type').notNull()
```

**TypeScript Type:**
```typescript
export type TransactionType = 'income' | 'expense'
```

---

## Migration Strategy

### Drizzle-Kit Commands

```bash
# 1. Generate migration from schema changes
npx drizzle-kit generate

# 2. Apply migration to database
npx drizzle-kit push

# 3. Open Drizzle Studio for verification
npx drizzle-kit studio
```

### Migration Workflow

```mermaid
graph LR
    A[Edit schema.ts] --> B[drizzle-kit generate]
    B --> C[SQL migration created<br/>in drizzle/migrations/]
    C --> D[drizzle-kit push]
    D --> E[PostgreSQL updated]
    E --> F[drizzle-kit studio]
    F --> G[Verify in browser]
```

### Configuration

```typescript
// drizzle.config.ts
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './lib/db/schema.ts',
  out: './drizzle/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
```

### Environment Variables

```bash
# .env
DATABASE_URL=postgresql://budget:budget123@localhost:5432/budget_tracker
```

---

## Query Patterns

### 1. Get Transactions with Filters

```typescript
import { db } from '@/lib/db'
import { transactions } from '@/lib/db/schema'
import { eq, and, gte, lte, desc, inArray } from 'drizzle-orm'

export async function getTransactions(filters: FilterState) {
  const conditions = []

  // Date range filter
  if (filters.startDate) {
    conditions.push(gte(transactions.date, filters.startDate))
  }
  if (filters.endDate) {
    conditions.push(lte(transactions.date, filters.endDate))
  }

  // Type filter
  if (filters.type && filters.type !== 'all') {
    conditions.push(eq(transactions.type, filters.type))
  }

  // Category filter
  if (filters.categories.length > 0) {
    conditions.push(inArray(transactions.category, filters.categories))
  }

  return db
    .select()
    .from(transactions)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(transactions.date))
    .limit(20)
}
```

### 2. Monthly Summary Aggregation

```typescript
import { sql } from 'drizzle-orm'

export async function getMonthlySummary(year: number, month: number) {
  const startDate = new Date(year, month - 1, 1)
  const endDate = new Date(year, month, 0, 23, 59, 59)

  const results = await db
    .select({
      type: transactions.type,
      total: sql<string>`SUM(${transactions.amount})`,
    })
    .from(transactions)
    .where(
      and(
        gte(transactions.date, startDate),
        lte(transactions.date, endDate)
      )
    )
    .groupBy(transactions.type)

  const income = parseFloat(results.find(r => r.type === 'income')?.total || '0')
  const expense = parseFloat(results.find(r => r.type === 'expense')?.total || '0')
  const daysInMonth = new Date(year, month, 0).getDate()

  return {
    income,
    expense,
    net: income - expense,
    avgDailySpending: expense / daysInMonth,
  }
}
```

### 3. Category Breakdown

```typescript
export async function getCategoryBreakdown(startDate: Date, endDate: Date) {
  const results = await db
    .select({
      category: transactions.category,
      amount: sql<string>`SUM(${transactions.amount})`,
      count: sql<number>`COUNT(*)`,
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

  return results.map(r => ({
    category: r.category,
    amount: parseFloat(r.amount),
    count: r.count,
    percentage: Math.round((parseFloat(r.amount) / total) * 100),
  }))
}
```

### 4. Monthly Trend

```typescript
export async function getMonthlyTrend(months: number = 6) {
  const endDate = new Date()
  const startDate = new Date()
  startDate.setMonth(startDate.getMonth() - months + 1)
  startDate.setDate(1)

  const results = await db
    .select({
      year: sql<number>`EXTRACT(YEAR FROM ${transactions.date})`,
      month: sql<number>`EXTRACT(MONTH FROM ${transactions.date})`,
      type: transactions.type,
      total: sql<string>`SUM(${transactions.amount})`,
    })
    .from(transactions)
    .where(gte(transactions.date, startDate))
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

  results.forEach(r => {
    const key = `${r.year}-${String(r.month).padStart(2, '0')}`
    if (!monthlyData.has(key)) {
      monthlyData.set(key, { income: 0, expense: 0 })
    }
    const data = monthlyData.get(key)!
    data[r.type] = parseFloat(r.total)
  })

  return Array.from(monthlyData.entries()).map(([month, data]) => ({
    month,
    ...data,
  }))
}
```

---

## Type Safety

### Drizzle Type Inference

Drizzle automatically infers TypeScript types from your schema:

```typescript
// From schema definition
export type Transaction = typeof transactions.$inferSelect
export type NewTransaction = typeof transactions.$inferInsert
```

### Inferred Types

**Transaction (Select):**
```typescript
type Transaction = {
  id: string
  type: 'income' | 'expense'
  amount: string  // numeric stored as string
  category: string
  description: string | null
  date: Date
  createdAt: Date
}
```

**NewTransaction (Insert):**
```typescript
type NewTransaction = {
  id?: string           // Optional (auto-generated)
  type: 'income' | 'expense'
  amount: string
  category: string
  description?: string | null
  date: Date
  createdAt?: Date      // Optional (defaultNow)
}
```

### Usage Example

```typescript
// Type-safe insert
const newTx: NewTransaction = {
  type: 'expense',
  amount: '50.00',
  category: '식비',
  date: new Date(),
  // id and createdAt auto-generated
}

const [created] = await db
  .insert(transactions)
  .values(newTx)
  .returning()

// created is typed as Transaction
console.log(created.id) // string
console.log(created.type) // 'income' | 'expense'
```

### Application Types

```typescript
// lib/types/transaction.ts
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
```

---

## Docker Setup

### docker-compose.yml

```yaml
# docker/docker-compose.yml
services:
  postgres:
    image: postgres:16-alpine
    container_name: budget-postgres
    environment:
      POSTGRES_USER: budget
      POSTGRES_PASSWORD: budget123
      POSTGRES_DB: budget_tracker
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

### Commands

```bash
# Start database
docker-compose -f docker/docker-compose.yml up -d

# Stop database
docker-compose -f docker/docker-compose.yml down

# View logs
docker-compose -f docker/docker-compose.yml logs -f postgres

# Connect to psql
docker exec -it budget-postgres psql -U budget -d budget_tracker
```

---

## Verification Checklist

- [ ] PostgreSQL container running (`docker ps`)
- [ ] Migrations applied (`npx drizzle-kit push`)
- [ ] Tables created (verify in Drizzle Studio)
- [ ] Indexes created (check with `\d transactions` in psql)
- [ ] Enum type created (`\dT+` in psql)
- [ ] CRUD operations working (test via Server Actions)
