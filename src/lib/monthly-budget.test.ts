import {
  getMonthlyBudgetMinorUnits,
  getMonthlyBudgetSummary,
} from './monthly-budget'
import { getCurrencyFromGroup } from './utils'

const now = new Date('2024-02-15T13:00:00Z')
const usd = getCurrencyFromGroup({ currency: '$', currencyCode: 'USD' })

function expense(date: string, amount: number, isReimbursement = false) {
  return { expenseDate: new Date(date), amount, isReimbursement }
}

describe('monthly budget summary', () => {
  it('returns normal net spending, percentage and remaining minor units', () => {
    const summary = getMonthlyBudgetSummary(
      [expense('2024-02-02', 30_000), expense('2024-02-03', -5_000)],
      50_000,
      now,
    )
    expect(summary).toEqual({
      month: '2024-02',
      budget: 50_000,
      spent: 25_000,
      remaining: 25_000,
      fractionUsed: 0.5,
    })
  })

  it('includes both UTC month boundaries and excludes adjacent dates and reimbursements', () => {
    const summary = getMonthlyBudgetSummary(
      [
        expense('2024-01-31', 99_000),
        expense('2024-02-01', 40_000),
        expense('2024-02-29', 20_000),
        expense('2024-02-20', 30_000, true),
        expense('2024-03-01', 99_000),
      ],
      50_000,
      new Date('2024-02-01T00:00:00Z'),
    )
    expect(summary).toMatchObject({
      month: '2024-02',
      spent: 60_000,
      remaining: -10_000,
      fractionUsed: 1.2,
    })
  })

  it('returns spending without comparison values when the budget is unset', () => {
    expect(
      getMonthlyBudgetSummary([expense('2024-02-10', 100)], null, now),
    ).toMatchObject({
      budget: null,
      spent: 100,
      remaining: null,
      fractionUsed: null,
    })
  })

  it('resets spending in an empty month after the UTC year rolls over', () => {
    expect(
      getMonthlyBudgetSummary(
        [expense('2024-12-31', 50_000)],
        50_000,
        new Date('2025-01-01T00:00:00Z'),
      ),
    ).toMatchObject({
      month: '2025-01',
      spent: 0,
      remaining: 50_000,
      fractionUsed: 0,
    })
  })

  it('reports zero remaining when the budget is reached exactly', () => {
    expect(
      getMonthlyBudgetSummary([expense('2024-02-10', 2_000)], 2_000, now),
    ).toMatchObject({ remaining: 0, fractionUsed: 1 })
  })
})

describe('budget amount validation', () => {
  it.each([
    '0',
    '-3',
    '40.001',
    '1e3',
    'Infinity',
    '',
    '2,147,483.65',
    '21474836.48',
  ])('rejects %j for USD', (value) => {
    expect(getMonthlyBudgetMinorUnits(value, usd)).toBeUndefined()
  })

  it('uses each currency’s precision and accepts a decimal comma', () => {
    const jpy = getCurrencyFromGroup({ currency: '¥', currencyCode: 'JPY' })
    const kwd = getCurrencyFromGroup({ currency: 'KD', currencyCode: 'KWD' })
    const custom = getCurrencyFromGroup({ currency: 'X', currencyCode: null })
    expect(getMonthlyBudgetMinorUnits('350', jpy)).toBe(350)
    expect(getMonthlyBudgetMinorUnits('350.1', jpy)).toBeUndefined()
    expect(getMonthlyBudgetMinorUnits('3,125', kwd)).toBe(3125)
    expect(getMonthlyBudgetMinorUnits('1.25', custom)).toBe(125)
    expect(getMonthlyBudgetMinorUnits('21474836.47', usd)).toBe(2_147_483_647)
  })
})
