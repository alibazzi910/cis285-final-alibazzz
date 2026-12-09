import type { Currency } from './currency'
import { monthlyBudgetInputSchema } from './schemas'
import { filterExpensesByDateRange, getTotalGroupSpending } from './totals'
import { amountAsMinorUnits } from './utils'

export function getMonthlyBudgetMinorUnits(value: string, currency: Currency) {
  const parsed = monthlyBudgetInputSchema.safeParse(value)
  if (!parsed.success) return undefined

  const decimal = parsed.data.replace(',', '.')
  const fraction = decimal.split('.')[1] ?? ''
  if (fraction.length > currency.decimal_digits) return undefined

  const amount = amountAsMinorUnits(Number(decimal), currency)
  if (!Number.isInteger(amount) || amount < 1 || amount > 2_147_483_647)
    return undefined

  return amount
}

type BudgetExpense = {
  expenseDate: Date
  amount: number
  isReimbursement: boolean
}

export function getMonthlyBudgetSummary(
  expenses: BudgetExpense[],
  budget: number | null,
  now: Date,
) {
  const month = now.toISOString().slice(0, 7)
  const lastDay = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0),
  )
    .toISOString()
    .slice(0, 10)
  const spent = getTotalGroupSpending(
    filterExpensesByDateRange(expenses, `${month}-01`, lastDay),
  )

  return {
    month,
    budget,
    spent,
    remaining: budget === null ? null : budget - spent,
    fractionUsed: budget === null ? null : spent / budget,
  }
}
