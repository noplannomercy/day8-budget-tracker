'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { createTransaction, updateTransaction } from '@/app/actions/transactions'
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, CATEGORY_ICONS } from '@/lib/constants'
import type { Transaction } from '@/lib/db/schema'
import type { TransactionType } from '@/lib/types/transaction'

interface TransactionFormProps {
  transaction?: Transaction // If provided, we're editing
  onClose?: () => void
  trigger?: React.ReactNode
}

export function TransactionForm({ transaction, onClose, trigger }: TransactionFormProps) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [showCalendar, setShowCalendar] = useState(false)

  const isEditing = !!transaction

  // Form state
  const [type, setType] = useState<TransactionType>(transaction?.type ?? 'expense')
  const [amount, setAmount] = useState(
    transaction?.amount ? String(Math.round(parseFloat(String(transaction.amount)))) : ''
  )
  const [category, setCategory] = useState(transaction?.category ?? '')
  const [description, setDescription] = useState(transaction?.description ?? '')
  const [date, setDate] = useState<Date>(transaction?.date ?? new Date())

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  const resetForm = () => {
    if (!isEditing) {
      setType('expense')
      setAmount('')
      setCategory('')
      setDescription('')
      setDate(new Date())
    }
    setError(null)
    setShowCalendar(false)
  }

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen)
    if (!newOpen) {
      resetForm()
      onClose?.()
    }
  }

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType)
    setCategory('') // Reset category when type changes
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    startTransition(async () => {
      const data = {
        type,
        amount: amount.toString(),
        category,
        description: description || null,
        date,
      }

      const result = isEditing
        ? await updateTransaction(transaction.id, data)
        : await createTransaction(data)

      if (result.success) {
        handleOpenChange(false)
      } else {
        setError(result.error)
      }
    })
  }

  const formatDateDisplay = (d: Date) => {
    return d.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            + 거래 추가
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? '거래 수정' : '새 거래 추가'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {error && (
            <div className="text-sm text-red-500 bg-red-50 p-2 rounded">
              {error}
            </div>
          )}

          {/* Type Select */}
          <div className="space-y-2">
            <label className="text-sm font-medium">유형</label>
            <Select value={type} onValueChange={(v) => handleTypeChange(v as TransactionType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="income">💰 수입</SelectItem>
                <SelectItem value="expense">💸 지출</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Amount Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium">금액</label>
            <Input
              type="number"
              placeholder="금액 입력"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="1"
              step="1"
              required
            />
          </div>

          {/* Category Select */}
          <div className="space-y-2">
            <label className="text-sm font-medium">카테고리</label>
            <Select value={category} onValueChange={setCategory} required>
              <SelectTrigger>
                <SelectValue placeholder="카테고리 선택" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {CATEGORY_ICONS[cat] || ''} {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Description Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium">설명 (선택)</label>
            <Input
              type="text"
              placeholder="거래 설명"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Date Picker */}
          <div className="space-y-2">
            <label className="text-sm font-medium">날짜</label>
            <div className="relative">
              <Button
                type="button"
                variant="outline"
                className="w-full justify-start text-left font-normal"
                onClick={() => setShowCalendar(!showCalendar)}
              >
                📅 {formatDateDisplay(date)}
              </Button>
              {showCalendar && (
                <div className="absolute z-10 mt-1 bg-white border rounded-md shadow-lg">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(d) => {
                      if (d) {
                        setDate(d)
                        setShowCalendar(false)
                      }
                    }}
                    disabled={(d) => d > new Date()}
                    initialFocus
                  />
                </div>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
            >
              취소
            </Button>
            <Button type="submit" disabled={isPending || !category}>
              {isPending ? '저장 중...' : isEditing ? '수정' : '추가'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
