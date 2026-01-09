# Budget Tracker

개인 수입/지출 관리 웹 애플리케이션

## Tech Stack

- **Framework:** Next.js 16 (App Router) + TypeScript
- **Database:** PostgreSQL 16 (Docker) + Drizzle ORM
- **UI:** shadcn/ui + Tailwind CSS + Recharts

## Commands

```bash
# Development
npm run dev

# Build
npm run build

# Database
docker-compose -f docker/docker-compose.yml up -d  # Start PostgreSQL
npx drizzle-kit generate                           # Generate migrations
npx drizzle-kit push                               # Apply migrations
npx drizzle-kit studio                             # Open Drizzle Studio
```

## Project Structure

```
app/
├── actions/
│   ├── transactions.ts    # CRUD actions
│   └── stats.ts           # Statistics actions
├── components/
│   ├── transaction-form.tsx
│   ├── transaction-list.tsx
│   ├── transaction-item.tsx
│   ├── stats-overview.tsx
│   ├── category-chart.tsx
│   ├── monthly-trend-chart.tsx
│   ├── charts-section.tsx
│   ├── filter-bar.tsx
│   ├── date-filter.tsx
│   ├── type-filter.tsx
│   └── category-filter.tsx
├── layout.tsx
└── page.tsx

lib/
├── db/
│   ├── index.ts           # Drizzle client
│   └── schema.ts          # DB schema
├── types/
│   └── transaction.ts     # Type definitions
├── constants.ts           # Categories
└── utils.ts               # Formatters

components/ui/             # shadcn/ui components
```

## Key Files

| File | Description |
|------|-------------|
| `lib/db/schema.ts` | Drizzle schema (transactions table) |
| `lib/constants.ts` | Income/Expense categories |
| `app/actions/transactions.ts` | CRUD Server Actions |
| `app/actions/stats.ts` | Statistics queries |

## Development Rules

### Server/Client Components
- Server Components: default (no directive)
- Client Components: `'use client'` for interactivity
- Server Actions: `'use server'` required

### Database
- Always run migrations after schema changes
- Use Drizzle Studio to verify data
- Never query DB in Client Components

### Validation
- Amount must be positive
- Date cannot be future
- Category must be from predefined list
