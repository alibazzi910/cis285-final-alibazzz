import { prisma } from '@/lib/prisma'

async function seedDemo() {
  const groupId = 'final-demo'
  const budget = 50_000
  const participants = [
    { id: 'final-demo-alex', name: 'Alex' },
    { id: 'final-demo-sam', name: 'Sam' },
  ]
  const [alex, sam] = participants
  const now = new Date()
  const year = now.getUTCFullYear()
  const month = now.getUTCMonth()
  const thisMonth = new Date(Date.UTC(year, month, 1))
  const lastMonth = new Date(Date.UTC(year, month, 0))
  const expenses = [
    {
      key: 'stay',
      title: 'Cabin rental',
      amount: 42_000,
      expenseDate: thisMonth,
    },
    { key: 'food', title: 'Groceries', amount: 14_500, expenseDate: thisMonth },
    {
      key: 'income',
      title: 'Grocery refund',
      amount: -500,
      expenseDate: thisMonth,
    },
    {
      key: 'transfer',
      title: 'Repayment',
      amount: 8_000,
      expenseDate: thisMonth,
      isReimbursement: true,
    },
    {
      key: 'previous',
      title: 'Last month’s outing',
      amount: 21_000,
      expenseDate: lastMonth,
    },
  ]

  await prisma.$transaction(async (tx) => {
    const group = {
      name: 'Monthly Budget Demo',
      currency: '$',
      currencyCode: 'USD',
      monthlyBudget: budget,
    }
    await tx.group.upsert({
      where: { id: groupId },
      create: { id: groupId, ...group },
      update: { ...group, deleteAt: null },
    })
    for (const participant of participants) {
      await tx.participant.upsert({
        where: { id: participant.id },
        create: { ...participant, groupId },
        update: { name: participant.name },
      })
    }
    for (const { key, isReimbursement = false, ...expense } of expenses) {
      const id = `${groupId}-${key}`
      const data = { ...expense, isReimbursement, paidById: alex.id }
      await tx.expense.upsert({
        where: { id },
        create: { id, groupId, ...data },
        update: data,
      })
      await tx.expensePaidFor.createMany({
        data: (isReimbursement ? [sam] : participants).map(
          ({ id: participantId }) => ({
            expenseId: id,
            participantId,
          }),
        ),
        skipDuplicates: true,
      })
    }
  })
  console.log('Seeded /groups/final-demo/stats with a $500.00 monthly budget.')
}

seedDemo()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
