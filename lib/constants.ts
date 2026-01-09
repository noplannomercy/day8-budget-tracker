export const INCOME_CATEGORIES = [
  '급여',
  '사이드프로젝트',
  '투자수익',
  '기타',
] as const

export const EXPENSE_CATEGORIES = [
  '식비',
  '교통비',
  '주거비',
  '쇼핑',
  '건강/의료',
  '교육',
  '오락',
  '기타',
] as const

export const CATEGORY_ICONS: Record<string, string> = {
  // Income
  '급여': '💰',
  '사이드프로젝트': '💼',
  '투자수익': '📈',
  // Expense
  '식비': '🍔',
  '교통비': '🚗',
  '주거비': '🏠',
  '쇼핑': '🛍️',
  '건강/의료': '💊',
  '교육': '📚',
  '오락': '🎮',
  '기타': '🔧',
}

export type IncomeCategory = typeof INCOME_CATEGORIES[number]
export type ExpenseCategory = typeof EXPENSE_CATEGORIES[number]
