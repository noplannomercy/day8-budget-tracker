import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { TransactionItem } from './transaction-item'
import { getTransactions } from '@/app/actions/transactions'
import type { FilterState } from '@/lib/types/transaction'

interface TransactionListProps {
  filters?: Partial<FilterState>
}

export async function TransactionList({ filters }: TransactionListProps) {
  const transactions = await getTransactions(filters)

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg">거래 내역이 없습니다</p>
        <p className="text-sm mt-2">새 거래를 추가해보세요!</p>
      </div>
    )
  }

  return (
    <div className="rounded-md border overflow-x-auto">
      <Table className="min-w-[600px]">
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">날짜</TableHead>
            <TableHead className="w-[80px]">유형</TableHead>
            <TableHead className="w-[120px]">카테고리</TableHead>
            <TableHead className="w-[120px]">금액</TableHead>
            <TableHead>설명</TableHead>
            <TableHead className="text-right w-[100px]">작업</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((transaction) => (
            <TransactionItem key={transaction.id} transaction={transaction} />
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
