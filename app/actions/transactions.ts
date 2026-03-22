'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { transactions, type NewTransaction, type Transaction } from '@/lib/db/schema'
import { eq, and, gte, lte, desc, inArray } from 'drizzle-orm'
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '@/lib/constants'
import type { FilterState, ActionResult } from '@/lib/types/transaction'

// Validation helpers
function validateTransaction(data: {
  type: string
  amount: string
  category: string
  date: Date
}): string | null {
  const amount = parseFloat(data.amount)
  if (isNaN(amount) || amount <= 0) {
    return 'Amount must be a positive number'
  }

  const today = new Date()
  today.setHours(23, 59, 59, 999)
  if (data.date > today) {
    return 'Date cannot be in the future'
  }

  const validCategories =
    data.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
  if (!validCategories.includes(data.category as any)) {
    return 'Invalid category for transaction type'
  }

  return null
}

// CREATE
export async function createTransaction(
  data: Omit<NewTransaction, 'id' | 'createdAt'>
): Promise<ActionResult<Transaction>> {
  try {
    const error = validateTransaction({
      type: data.type,
      amount: data.amount,
      category: data.category,
      date: data.date,
    })
    if (error) {
      return { success: false, error }
    }

    const [newTransaction] = await db
      .insert(transactions)
      .values(data)
      .returning()

    revalidatePath('/')
    return { success: true, data: newTransaction }
  } catch (e) {
    console.error('Failed to create transaction:', e)
    return { success: false, error: 'Failed to create transaction' }
  }
}

// UPDATE
export async function updateTransaction(
  id: string,
  data: Partial<Omit<NewTransaction, 'id' | 'createdAt'>>
): Promise<ActionResult<Transaction>> {
  try {
    // Get existing transaction
    const [existing] = await db
      .select()
      .from(transactions)
      .where(eq(transactions.id, id))

    if (!existing) {
      return { success: false, error: 'Transaction not found' }
    }

    // Merge with existing data for validation
    const merged = {
      type: data.type ?? existing.type,
      amount: data.amount ?? existing.amount,
      category: data.category ?? existing.category,
      date: data.date ?? existing.date,
    }

    const error = validateTransaction(merged)
    if (error) {
      return { success: false, error }
    }

    const [updated] = await db
      .update(transactions)
      .set(data)
      .where(eq(transactions.id, id))
      .returning()

    revalidatePath('/')
    return { success: true, data: updated }
  } catch (e) {
    console.error('Failed to update transaction:', e)
    return { success: false, error: 'Failed to update transaction' }
  }
}

// DELETE
export async function deleteTransaction(
  id: string
): Promise<ActionResult<{ id: string }>> {
  try {
    const [deleted] = await db
      .delete(transactions)
      .where(eq(transactions.id, id))
      .returning({ id: transactions.id })

    if (!deleted) {
      return { success: false, error: 'Transaction not found' }
    }

    revalidatePath('/')
    return { success: true, data: deleted }
  } catch (e) {
    console.error('Failed to delete transaction:', e)
    return { success: false, error: 'Failed to delete transaction' }
  }
}

// READ (Query function - can be called from Server Components)
export async function getTransactions(
  filters?: Partial<FilterState>
): Promise<Transaction[]> {
  try {
    const conditions = []

    if (filters?.startDate) {
      conditions.push(gte(transactions.date, filters.startDate))
    }
    if (filters?.endDate) {
      conditions.push(lte(transactions.date, filters.endDate))
    }
    if (filters?.type && filters.type !== 'all') {
      conditions.push(eq(transactions.type, filters.type))
    }
    if (filters?.categories && filters.categories.length > 0) {
      conditions.push(inArray(transactions.category, filters.categories))
    }

    return db
      .select()
      .from(transactions)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(transactions.date))
      .limit(20)
  } catch (e) {
    console.error('Failed to get transactions:', e)
    return []
  }
}

// Get single transaction by ID
export async function getTransactionById(
  id: string
): Promise<Transaction | null> {
  try {
    const [transaction] = await db
      .select()
      .from(transactions)
      .where(eq(transactions.id, id))

    return transaction ?? null
  } catch (e) {
    console.error('Failed to get transaction:', e)
    return null
  }
}
