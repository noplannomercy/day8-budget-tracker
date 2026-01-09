import {
  pgTable,
  pgEnum,
  uuid,
  numeric,
  text,
  timestamp,
  index,
} from 'drizzle-orm/pg-core'

// Enum for transaction type
export const transactionTypeEnum = pgEnum('transaction_type', ['income', 'expense'])

// Transactions table with indexes
export const transactions = pgTable(
  'transactions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    type: transactionTypeEnum('type').notNull(),
    amount: numeric('amount', { precision: 10, scale: 2 }).notNull(),
    category: text('category').notNull(),
    description: text('description'),
    date: timestamp('date', { mode: 'date' }).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_transactions_date').on(table.date),
    index('idx_transactions_type').on(table.type),
    index('idx_transactions_category').on(table.category),
  ]
)

// Type inference for TypeScript
export type Transaction = typeof transactions.$inferSelect
export type NewTransaction = typeof transactions.$inferInsert
