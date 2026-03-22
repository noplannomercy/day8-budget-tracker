# Budget Tracker - Architecture Documentation

## System Overview

The Budget Tracker is built using **Next.js 16 App Router** architecture, leveraging React Server Components for optimal performance and user experience.

### Core Architecture Principles

- **Server Components**: Used for data fetching and rendering (StatsOverview, TransactionList) - zero client-side JavaScript
- **Client Components**: Used for interactivity (forms, charts, filters) - requires event handlers and state management
- **Server Actions**: Handle all data mutations (create, update, delete) with automatic cache revalidation
- **Drizzle ORM**: Type-safe database access with PostgreSQL

### System Architecture Diagram

```mermaid
graph TB
    A[Browser/Client] --> B[Next.js App Router]
    B --> C[Server Components<br/>StatsOverview, TransactionList]
    B --> D[Client Components<br/>Forms, Charts, Filters]
    D --> E[Server Actions<br/>transactions.ts, stats.ts]
    E --> F[Drizzle ORM<br/>Type-safe queries]
    F --> G[(PostgreSQL Database<br/>Docker)]
    C --> F
    G --> F
    F --> E
    E --> D
    F --> C

    style C fill:#90EE90
    style D fill:#87CEEB
    style E fill:#FFD700
    style F fill:#FFA07A
    style G fill:#DDA0DD
```

---

## Folder Structure

```
day8-budget-tracker/
├── app/
│   ├── actions/                    # Server Actions (mutations & queries)
│   │   ├── transactions.ts         # CRUD operations for transactions
│   │   └── stats.ts                # Statistics & aggregations
│   │
│   ├── components/                 # Domain-specific components
│   │   ├── transaction-form.tsx    # Client - Add/Edit transaction dialog
│   │   ├── transaction-list.tsx    # Server - Display transactions table
│   │   ├── transaction-item.tsx    # Client - Individual row with actions
│   │   ├── stats-overview.tsx      # Server - Summary cards (income/expense/balance)
│   │   ├── category-chart.tsx      # Client - Pie chart for expense breakdown
│   │   ├── monthly-trend-chart.tsx # Client - Bar chart for monthly trends
│   │   ├── charts-section.tsx     # Server - Parallel chart data fetching
│   │   ├── filter-bar.tsx         # Client - Filter container with Suspense
│   │   ├── date-filter.tsx        # Client - Date range selector
│   │   ├── type-filter.tsx        # Client - Income/Expense type filter
│   │   └── category-filter.tsx    # Client - Category dropdown filter
│   │
│   ├── layout.tsx                  # Root layout with metadata
│   ├── page.tsx                    # Dashboard page (composes all components)
│   └── globals.css                 # Tailwind CSS with custom theme variables
│
├── components/
│   └── ui/                         # shadcn/ui base components
│       ├── button.tsx              # Button with variants
│       ├── card.tsx                # Card layout components
│       ├── input.tsx               # Form input
│       ├── select.tsx              # Dropdown select
│       ├── dialog.tsx              # Modal dialog
│       ├── table.tsx               # Data table
│       ├── badge.tsx               # Label/tag badges
│       └── calendar.tsx            # Date picker
│
├── lib/
│   ├── db/
│   │   ├── index.ts                # Drizzle client initialization
│   │   └── schema.ts               # Database schema definition
│   │
│   ├── constants.ts                # Category definitions (income/expense)
│   ├── types/
│   │   └── transaction.ts          # TypeScript type definitions
│   └── utils.ts                    # Utility functions (cn, date formatting)
│
├── drizzle/
│   └── migrations/                 # Auto-generated SQL migrations
│
├── docker/
│   └── docker-compose.yml          # PostgreSQL 16 container setup
│
├── docs/
│   ├── PRD.md                      # Product Requirements Document
│   └── ARCHITECTURE.md             # This file
│
├── drizzle.config.ts               # Drizzle ORM configuration
├── .env                            # Environment variables (DB connection)
├── components.json                 # shadcn/ui configuration
└── package.json                    # Dependencies and scripts
```

### Directory Purposes

- **app/actions/**: Server-side functions with `'use server'` directive for all database operations
- **app/components/**: Domain components specific to budget tracking (split by Server/Client)
- **components/ui/**: Reusable UI primitives from shadcn/ui (no business logic)
- **lib/db/**: Database layer (schema, client, migrations)
- **lib/types/**: Shared TypeScript types for type safety across the app

---

## Component Hierarchy

```mermaid
graph TD
    A[page.tsx<br/>Dashboard Root] --> B[StatsOverview<br/>Server Component]
    A --> C[CategoryChart<br/>Client Component]
    A --> D[MonthlyTrendChart<br/>Client Component]
    A --> E[DateFilter<br/>Client Component]
    A --> F[TransactionList<br/>Server Component]
    A --> G[TransactionForm<br/>Client Component<br/>Dialog]
    F --> H[TransactionItem<br/>Client Component<br/>Edit/Delete buttons]

    style A fill:#FFE4B5
    style B fill:#90EE90
    style F fill:#90EE90
    style C fill:#87CEEB
    style D fill:#87CEEB
    style E fill:#87CEEB
    style G fill:#87CEEB
    style H fill:#87CEEB
```

**Legend:**
- 🟢 Green: Server Components (data fetching, no client JS)
- 🔵 Blue: Client Components (interactivity, useState, event handlers)

### Component Responsibilities

| Component | Type | Purpose | Key Features |
|-----------|------|---------|--------------|
| **page.tsx** | Server | Dashboard root | Composes all components, handles URL params |
| **StatsOverview** | Server | Display summary cards | Fetches date-range summary (income/expense/balance), responds to filter |
| **CategoryChart** | Client | Pie chart visualization | Recharts integration, category breakdown |
| **MonthlyTrendChart** | Client | Bar chart visualization | Income vs expense trends over months |
| **DateFilter** | Client | Filter UI controls | Date range selector, type/category filters |
| **TransactionList** | Server | Display transactions | Fetches filtered transactions, passes to items |
| **TransactionItem** | Client | Individual transaction row | Edit/Delete buttons, optimistic updates |
| **TransactionForm** | Client | Add/Edit dialog | Form validation, Server Action calls |

---

## Data Flow

### Request Flow (User Action → Database)

```mermaid
sequenceDiagram
    participant User
    participant ClientComponent as Client Component<br/>(TransactionForm)
    participant ServerAction as Server Action<br/>(createTransaction)
    participant Drizzle as Drizzle ORM
    participant DB as PostgreSQL

    User->>ClientComponent: Submit form
    ClientComponent->>ClientComponent: Validate input
    ClientComponent->>ServerAction: Call createTransaction(data)
    ServerAction->>ServerAction: Server-side validation
    ServerAction->>Drizzle: db.insert(transactions).values(data)
    Drizzle->>DB: Execute SQL INSERT
    DB-->>Drizzle: Success + new row
    Drizzle-->>ServerAction: Return inserted transaction
    ServerAction->>ServerAction: revalidatePath('/')
    ServerAction-->>ClientComponent: Success response
    ClientComponent->>ClientComponent: Reset form, close dialog
    Note over ClientComponent: Page automatically re-renders<br/>Server Components re-fetch data
```

### Data Mutation Flow

1. **User Action**: User interacts with Client Component (submit form, click delete button)
2. **Client Validation**: Basic validation in client (required fields, amount > 0)
3. **Server Action Call**: Client calls Server Action function
4. **Server Validation**: Server performs strict validation and authorization
5. **Drizzle Query**: Server Action uses Drizzle ORM to execute SQL
6. **Database Update**: PostgreSQL processes the query and returns result
7. **Cache Revalidation**: `revalidatePath('/')` invalidates Next.js cache
8. **Automatic Re-render**: Server Components re-fetch with fresh data
9. **UI Update**: User sees updated data without manual refresh

### Query Flow (Page Load)

```mermaid
graph LR
    A[User visits /] --> B[Next.js Server]
    B --> C[Render page.tsx]
    C --> D[StatsOverview fetches<br/>getMonthlySummary]
    C --> E[TransactionList fetches<br/>getTransactions]
    D --> F[Drizzle Query]
    E --> F
    F --> G[(PostgreSQL)]
    G --> F
    F --> D
    F --> E
    D --> H[Render HTML]
    E --> H
    H --> I[Send to Browser]
    I --> J[Hydrate Client Components<br/>Charts, Forms, Filters]
```

---

## Drizzle ORM Architecture

### Schema Definition

```typescript
// lib/db/schema.ts
import { pgTable, text, numeric, timestamp, uuid, pgEnum } from 'drizzle-orm/pg-core'

// Enum for transaction type
export const transactionTypeEnum = pgEnum('transaction_type', ['income', 'expense'])

// Transactions table
export const transactions = pgTable('transactions', {
  id: uuid('id').defaultRandom().primaryKey(),
  type: transactionTypeEnum('type').notNull(),
  amount: numeric('amount', { precision: 10, scale: 2 }).notNull(),
  category: text('category').notNull(),
  description: text('description'),
  date: timestamp('date', { mode: 'date' }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Type inference for TypeScript
export type Transaction = typeof transactions.$inferSelect
export type NewTransaction = typeof transactions.$inferInsert
```

### Type Inference

Drizzle provides automatic TypeScript type inference:

- `$inferSelect`: Type for selecting/reading from database (includes defaults, auto-generated fields)
- `$inferInsert`: Type for inserting into database (excludes auto-generated fields like `id`, `createdAt`)

```typescript
// Automatically typed without manual type definitions
const newTx: NewTransaction = {
  type: 'expense',
  amount: '50.00',
  category: '식비',
  date: new Date(),
  // id and createdAt are auto-generated
}
```

### Migration Strategy

```bash
# 1. Generate migration from schema changes
npx drizzle-kit generate

# 2. Push migration to database
npx drizzle-kit push

# 3. Open Drizzle Studio for debugging
npx drizzle-kit studio
```

**Migration Flow:**
1. Modify `lib/db/schema.ts`
2. Run `drizzle-kit generate` → Creates SQL migration in `drizzle/migrations/`
3. Run `drizzle-kit push` → Applies migration to PostgreSQL
4. Drizzle tracks applied migrations automatically

### Query Patterns

```typescript
import { db } from '@/lib/db'
import { transactions } from '@/lib/db/schema'
import { eq, and, gte, lte, desc } from 'drizzle-orm'

// SELECT with filters
const results = await db
  .select()
  .from(transactions)
  .where(
    and(
      eq(transactions.type, 'expense'),
      gte(transactions.date, startDate),
      lte(transactions.date, endDate)
    )
  )
  .orderBy(desc(transactions.date))
  .limit(20)

// INSERT
const [newTx] = await db
  .insert(transactions)
  .values(newTransaction)
  .returning()

// UPDATE
await db
  .update(transactions)
  .set({ amount: '100.00' })
  .where(eq(transactions.id, txId))

// DELETE
await db
  .delete(transactions)
  .where(eq(transactions.id, txId))
```

### Index Strategy

```sql
-- Indexes for performance (created in migrations)
CREATE INDEX idx_transactions_date ON transactions(date DESC);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_category ON transactions(category);
```

**Rationale:**
- `date DESC`: Optimize "recent transactions" queries (most common use case)
- `type`: Fast filtering by income/expense
- `category`: Efficient category breakdown aggregations

---

## Tech Stack Details

### Next.js 16 App Router Features

| Feature | Usage | Purpose |
|---------|-------|---------|
| **Server Components** | Default for all components | Zero client JS, faster initial load, SEO-friendly |
| **Client Components** | `'use client'` directive | Interactive elements (forms, charts, filters) |
| **Server Actions** | `'use server'` directive | Type-safe API endpoints, automatic serialization |
| **revalidatePath** | After mutations | Cache invalidation, trigger re-renders |
| **Async Components** | `async function Component()` | Direct database queries in Server Components |

**Example:**
```typescript
// Server Component - async, direct DB access
export default async function TransactionList() {
  const txs = await getTransactions() // Server Action
  return <Table>...</Table>
}

// Client Component - interactivity
'use client'
export function TransactionForm() {
  const [amount, setAmount] = useState('')
  return <form onSubmit={handleSubmit}>...</form>
}
```

### Why Drizzle ORM vs Prisma?

| Aspect | Drizzle | Prisma |
|--------|---------|--------|
| **TypeScript Inference** | Superior - uses TypeScript types directly | Good - generates types from schema |
| **Bundle Size** | ~20KB | ~300KB+ (Prisma Client) |
| **Query Builder** | SQL-like, explicit | Custom DSL, abstracted |
| **Migrations** | Simple, SQL-based | Complex migration system |
| **Learning Curve** | Low (if you know SQL) | Medium (custom syntax) |
| **Performance** | Lightweight, minimal overhead | Heavier runtime |

**Decision:** Drizzle chosen for lighter weight, better TypeScript integration, and SQL familiarity.

### PostgreSQL + Docker Setup

```yaml
# docker/docker-compose.yml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: budget
      POSTGRES_PASSWORD: budget123
      POSTGRES_DB: budget_tracker
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
```

**Connection String:** `postgresql://budget:budget123@localhost:5432/budget_tracker`

### Recharts Integration

```typescript
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8']

export function CategoryChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          dataKey="amount"
          nameKey="category"
          cx="50%"
          cy="50%"
          outerRadius={80}
          label={({ category, percentage }) => `${category} ${percentage}%`}
        >
          {data.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  )
}
```

**Why Recharts?**
- React-native API (declarative, component-based)
- TypeScript support
- Responsive by default
- Small bundle size vs Chart.js

---

## Key Design Decisions

### 1. Server vs Client Component Strategy

**Decision:** Maximize Server Components, minimize Client Components

**Server Components (Default):**
- **StatsOverview**: Fetches monthly summary from database
- **TransactionList**: Queries filtered transactions
- **Benefits:**
  - Zero JavaScript sent to client
  - Direct database access (no API layer)
  - Automatic caching and revalidation
  - Better SEO and initial load performance

**Client Components (When Required):**
- **TransactionForm**: Requires `useState` for form fields, `onSubmit` handler
- **CategoryChart/MonthlyTrendChart**: Recharts requires client-side rendering
- **DateFilter**: Interactive dropdowns, date pickers with state
- **TransactionItem**: Edit/Delete buttons with event handlers

**Rationale:** Reduce client-side JavaScript for faster load times, better performance on low-end devices.

---

### 2. Transaction Management Approach

**Decision:** Server Actions for all mutations + Optimistic UI updates

**Architecture:**
```typescript
// Server Action (app/actions/transactions.ts)
'use server'
export async function createTransaction(data: NewTransaction) {
  // 1. Validate
  if (!data.amount || parseFloat(data.amount) <= 0) {
    throw new Error('Invalid amount')
  }

  // 2. Insert to database
  const [newTx] = await db.insert(transactions).values(data).returning()

  // 3. Revalidate cache
  revalidatePath('/')

  return newTx
}

// Client Component (app/components/transaction-form.tsx)
'use client'
export function TransactionForm() {
  const handleSubmit = async (data) => {
    await createTransaction(data) // Type-safe call
    // UI automatically updates via revalidation
  }
}
```

**Benefits:**
- **Type Safety**: End-to-end TypeScript from client to database
- **No REST API**: No need for `/api/transactions` endpoint
- **Automatic Serialization**: Server Actions handle JSON serialization
- **Progressive Enhancement**: Works without JavaScript (if needed)

**Optimistic Updates:**
```typescript
// Optional: Update UI immediately, rollback on error
const [optimisticTxs, setOptimisticTxs] = useOptimistic(transactions)
const handleDelete = async (id: string) => {
  setOptimisticTxs(txs => txs.filter(tx => tx.id !== id)) // Immediate UI update
  await deleteTransaction(id) // Actual deletion
}
```

---

### 3. Stats Calculation Strategy

**Decision:** Server-side SQL aggregations, pass computed data to client

**Server-Side Calculation:**
```typescript
// app/actions/stats.ts
'use server'
export async function getMonthlySummary(startDate: Date, endDate: Date) {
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

  const income = parseFloat(results.find(r => r.type === 'income')?.total || '0')
  const expense = parseFloat(results.find(r => r.type === 'expense')?.total || '0')
  // Uses elapsed days for current period, total days for past periods
  return { income, expense, net: income - expense, avgDailySpending }
}
```

**Client-Side Rendering:**
```typescript
// Server Component fetches, Client Component renders
export default async function Dashboard() {
  const summary = await getMonthlySummary(2026, 1)

  return (
    <>
      <StatsOverview data={summary} /> {/* Server Component */}
      <CategoryChart data={summary.categories} /> {/* Client Component */}
    </>
  )
}
```

**Rationale:**
- Database is optimized for aggregations (faster than JavaScript)
- Reduced data transfer (send aggregated results, not raw transactions)
- Server Components cache results automatically
- Client only handles visualization (Recharts)

---

### 4. Chart Library Choice

**Decision:** Recharts over Chart.js

| Criteria | Recharts | Chart.js |
|----------|----------|----------|
| **API Style** | Declarative (React components) | Imperative (canvas API) |
| **TypeScript** | First-class support | Community types |
| **React Integration** | Native React components | Requires wrapper (`react-chartjs-2`) |
| **Bundle Size** | ~50KB | ~200KB |
| **Customization** | Props-based, easy | Configuration objects, complex |

**Example Comparison:**

```typescript
// Recharts (Declarative)
<PieChart>
  <Pie data={data} dataKey="amount" />
</PieChart>

// Chart.js (Imperative)
const chartRef = useRef()
useEffect(() => {
  new Chart(chartRef.current, {
    type: 'pie',
    data: { datasets: [{ data: data.map(d => d.amount) }] }
  })
}, [data])
<canvas ref={chartRef} />
```

**Rationale:** Recharts aligns better with React's component model, easier to maintain, better TypeScript experience.

---

### 5. Filtering Architecture

**Decision:** URL search params + Server Components

```typescript
// app/page.tsx (Server Component)
export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { dateRange?: string; type?: string; categories?: string }
}) {
  const filters = {
    dateRange: searchParams.dateRange || 'this-month',
    type: searchParams.type || 'all',
    categories: searchParams.categories?.split(',') || [],
  }

  const transactions = await getTransactions(filters)

  return <TransactionList transactions={transactions} />
}

// app/components/date-filter.tsx (Client Component)
'use client'
export function DateFilter() {
  const router = useRouter()
  const handleChange = (value: string) => {
    router.push(`/?dateRange=${value}`) // Update URL
  }
}
```

**Benefits:**
- **Shareable URLs**: `/dashboard?dateRange=last-month&type=expense`
- **Back/Forward Navigation**: Browser history works correctly
- **No Client State**: Server Components read from URL
- **SEO Friendly**: Search engines can index filtered views

---

## Summary

The Budget Tracker architecture prioritizes:

1. **Performance**: Server Components for zero-JS data fetching
2. **Type Safety**: Drizzle ORM + TypeScript for end-to-end types
3. **Developer Experience**: Server Actions eliminate API boilerplate
4. **Maintainability**: Clear separation of Server/Client concerns
5. **User Experience**: Optimistic updates, automatic revalidation

This architecture leverages Next.js 16's cutting-edge features while maintaining simplicity and performance.
