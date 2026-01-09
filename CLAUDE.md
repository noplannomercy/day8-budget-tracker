# Budget Tracker

## Tech Stack
- Next.js 14 (App Router) + TypeScript (strict)
- PostgreSQL 16 (Docker) + Drizzle ORM
- shadcn/ui + Tailwind CSS + Recharts

## Commands
- Dev: `npm run dev`
- DB migrate: `npx drizzle-kit generate && npx drizzle-kit push`
- Drizzle Studio: `npx drizzle-kit studio`
- Docker: `docker-compose -f docker/docker-compose.yml up -d`

## Development Workflow
CRITICAL: Follow phase-based workflow
1. Complete each phase fully before moving on
2. Test manually in browser + verify data in Drizzle Studio
3. Commit after each phase
4. Reference docs/PRD.md for requirements

## Next.js Rules
IMPORTANT:
- Server Components by default (no directive needed)
- Add `'use client'` only for interactivity (forms, charts, event handlers)
- Add `'use server'` for all Server Actions
- NEVER query database in Client Components

## Drizzle Rules
YOU MUST:
- Define schema in `lib/db/schema.ts`
- Run migrations before writing feature code
- Use `$inferSelect` / `$inferInsert` for types
- Verify data with Drizzle Studio after mutations

NEVER:
- Query DB in Client Components
- Skip migrations after schema changes
- Use raw SQL strings (use Drizzle query builder)

## TypeScript Rules
- strict mode enabled in tsconfig.json
- NEVER use `any` type
- Define types in `lib/types/`
- Use Drizzle's inferred types for DB operations

## Testing Requirements
ALWAYS:
- Manual test all CRUD operations in browser
- Verify data integrity in Drizzle Studio
- Test filters (date range, type, category)
- Test charts with real data

## Critical Rules
**IMPORTANT:**
- Server Actions MUST have `'use server'`
- Amount MUST be positive (validate on server)
- Date MUST not be in the future
- Category MUST be from predefined list (see `lib/constants.ts`)

**YOU MUST:**
- Validate all inputs on server side
- Call `revalidatePath('/')` after mutations
- Format currency with `Intl.NumberFormat`
- Handle empty states (no transactions)

**NEVER:**
- Hardcode category lists (use constants)
- Skip input validation
- Forget error handling for DB operations
