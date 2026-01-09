'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { TableCell, TableRow } from '@/components/ui/table'
import { TransactionForm } from './transaction-form'
import { deleteTransaction } from '@/app/actions/transactions'
import { CATEGORY_ICONS } from '@/lib/constants'
import { formatCurrency, formatDateShort } from '@/lib/utils'
import type { Transaction } from '@/lib/db/schema'

interface TransactionItemProps {
  transaction: Transaction
}

export function TransactionItem({ transaction }: TransactionItemProps) {
  const [isPending, startTransition] = useTransition()
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleDelete = () => {
    startTransition(async () => {
      await deleteTransaction(transaction.id)
      setShowDeleteConfirm(false)
    })
  }

  const isIncome = transaction.type === 'income'
  const icon = CATEGORY_ICONS[transaction.category] || (isIncome ? '💰' : '💸')

  return (
    <TableRow className={isPending ? 'opacity-50' : ''}>
      <TableCell className="font-medium">
        {formatDateShort(transaction.date)}
      </TableCell>
      <TableCell>
        <Badge variant={isIncome ? 'default' : 'secondary'}>
          {isIncome ? '수입' : '지출'}
        </Badge>
      </TableCell>
      <TableCell>
        <span className="flex items-center gap-1">
          {icon} {transaction.category}
        </span>
      </TableCell>
      <TableCell className={isIncome ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
        {isIncome ? '+' : '-'}{formatCurrency(parseFloat(transaction.amount))}
      </TableCell>
      <TableCell className="text-muted-foreground max-w-[150px] truncate">
        {transaction.description || '-'}
      </TableCell>
      <TableCell className="text-right">
        {showDeleteConfirm ? (
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDelete}
              disabled={isPending}
            >
              삭제
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDeleteConfirm(false)}
            >
              취소
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-end gap-1">
            <TransactionForm
              transaction={transaction}
              trigger={
                <Button variant="ghost" size="sm">
                  ✏️
                </Button>
              }
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDeleteConfirm(true)}
            >
              🗑️
            </Button>
          </div>
        )}
      </TableCell>
    </TableRow>
  )
}
