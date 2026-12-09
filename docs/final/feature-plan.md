# F3 — Monthly Budget

## Existing system

The [architecture component diagram](../../design/final/architecture.puml) follows requests from the browser through Next.js App Router pages and their React components. The root layout mounts the tRPC provider in `src/trpc/client.tsx`, which batches HTTP requests to the Next.js route in `src/app/api/trpc/[trpc]/route.ts`. The route dispatches to the app router in `src/trpc/routers/_app.ts` and its nested group and category routers. The group layout loads `groups.get` and supplies the current-group context used by Edit and Stats. Procedures share Zod schemas and delegate data access to `src/lib/api.ts`. The Prisma client in `src/lib/prisma.ts` uses the PostgreSQL driver adapter to execute queries.

The [data model class diagram](../../design/final/data-model.puml) documents the existing eight models and three enums in `prisma/schema.prisma`. A group has participants, expenses and activity records. An expense has one payer, and the composite key in `ExpensePaidFor` identifies each participant’s share of that expense. Expenses can also have documents, a category and an optional recurring-frame link. The recurring link owns the unique foreign key to its current expense. Activity’s participant and expense IDs are scalar references. The diagram shows Prisma’s optional category relation and notes the required foreign key in the category migration.

### Add-expense request

1. `src/app/groups/[groupId]/expenses/create/page.tsx` renders `src/app/groups/[groupId]/expenses/create-expense-form.tsx`. The client wrapper fetches the group and categories, creates the ID used to preview uneven splits, and passes a submit callback to `src/app/groups/[groupId]/expenses/expense-form.tsx`.
2. The React form uses React Hook Form with the Zod resolver from `src/lib/schemas.ts`. On submit it converts the group-currency amount to integer minor units with `amountAsMinorUnits` from `src/lib/utils.ts`. The wrapper calls `groups.expenses.create` with the group ID, expense values, expense ID and optional active participant ID.
3. The HTTP handler dispatches through `src/trpc/routers/_app.ts`, `src/trpc/routers/groups/index.ts` and `src/trpc/routers/groups/expenses/index.ts`. `src/trpc/routers/groups/expenses/create.procedure.ts` validates the envelope and expense values with Zod before calling `createExpense` in `src/lib/api.ts`.
4. `createExpense` checks that the group exists and that the payer and beneficiaries belong to it. It logs a create activity, then calls `prisma.expense.create` with nested shares, documents and a recurring link where applicable. Prisma writes to PostgreSQL. The procedure returns the expense ID, and the client invalidates expense and Stats queries and navigates back to the group.

## Existing code I will change

| Path | Responsibility and proposed change |
| --- | --- |
| `prisma/schema.prisma` | Defines persistence. Add one nullable integer to `Group`. |
| `src/components/group-form.tsx` | Shared create/edit form. Show and prefill the optional budget field in Edit Group. |
| `src/lib/schemas.ts` | Shared Zod form contracts. Add optional nullable decimal text to the group update input, with a compatible shared form schema. |
| `src/trpc/routers/groups/update.procedure.ts` | Validates the mutation envelope. Accept the optional budget and currency context and expose expected input, missing-group and conflict errors. |
| `src/lib/api.ts` | Loads and writes groups. Validate against group currency settings, then save the budget and group settings consistently. |
| `src/trpc/routers/groups/stats/overview.procedure.ts` | Loads group and expense data for Stats. Return the current month’s budget summary from those existing reads. |
| `src/app/groups/[groupId]/stats/page.client.tsx` | Composes Stats cards and the range selector. Render a budget card above the selector. |
| `messages/en-US.json` | Add form labels, status text and validation messages. Other locales inherit the English defaults via `src/i18n/request.ts`. |

Reuse `groups.getDetails`, which returns the group from `getGroup` including its scalar fields, and the existing `EditGroup` success path, which invalidates group queries. Group creation continues to leave the budget unset.

## Requirements

1. **Set or replace one budget.** Given a group with any budget state, when a visitor saves a valid positive amount in Edit Group, then the group stores that single amount in its currency and shows it on reopening the form.
2. **Clear a budget.** Given a configured group, when a visitor clears the field and saves, then the budget is unset and Stats offers a link to Edit Group. Given a legacy group or update payload, when the stored budget is null or the payload omits the field, then Stats supports the unset state and the update preserves any existing budget.
3. **Compute calendar-month spending.** Given dated expenses, reimbursements and income, when Stats loads or its date selector changes, then the budget card shows the signed sum of non-reimbursement amounts from the first through the last day of the current UTC month, independent of the selector. An empty month shows zero.
4. **Highlight excess spending.** Given a configured budget, when monthly spending exceeds it, then the card shows “Over budget” and the excess amount with warning styling. Spending equal to the budget shows “Budget reached” and spending below it shows the remaining amount.
5. **Reject invalid amounts.** Given a malformed, zero, negative, over-precision or out-of-range amount, when the mutation is submitted, then the server rejects it and leaves the stored budget intact. Given a configured budget, when a currency-code change is submitted without clearing it, then the server rejects the change.

**Nonfunctional requirement.** Loading Stats with the budget card adds no HTTP request or database query to the existing overview load. Verify the same request and Prisma operation counts on equivalent group data with and without a budget.

**Out of scope.** Historical or per-category budgets, rollover, alerts, forecasts, blocking expense creation, budget setup during group creation, currency conversion of a saved budget and configurable group time zones.

## Proposed design

**Storage and write contract.** Add `Group.monthlyBudget Int?` with migration name `add_group_monthly_budget`. A null value represents an unset budget and existing rows require no backfill. Store group-currency minor units like `Expense.amount`. Extend `groups.update` with optional nullable budget text in `groupFormValues`. Omission preserves the stored value, explicit null clears it, and decimal text sets it. The form sends the field only if edited, mapping a deliberately emptied field to null. When setting an amount, the payload also includes the saved currency code and symbol shown when editing began. Read the saved amount through `groups.getDetails`.

**Server validation.** Validate decimal syntax with Zod, then validate precision using `getCurrencyFromGroup` and the effective group currency settings. Use the group’s currency digits, including zero for JPY and two for legacy custom symbols. Check that conversion via `amountAsMinorUnits` produces an integer in the range 1 through 2,147,483,647 before writing to PostgreSQL. Reject a currency-code change when the resulting budget would be set. A user can clear the budget while changing currency, then set it in the new currency on a subsequent save. Reject a stale submission if the supplied currency context differs from the current group. Normalize null and empty currency codes to the same custom-currency mode. A custom symbol edit keeps the existing two-decimal scale. Guard group settings writes against the currency and budget values read for validation, since the existing update always writes currency settings. Save the group update and existing `UPDATE_GROUP` activity in the same transaction, and return `CONFLICT` if the guarded update no longer matches. Keep unsubmitted budget changes out of the update payload.

**Stats read.** Extend `groups.stats.overview` with `monthlyBudget: { month, budget, spent, currency, currencyCode }`, where `month` is a UTC `YYYY-MM` key, `budget` is nullable and both amounts use minor units. Return the group currency code and symbol from the same group read so the card formats both amounts consistently. Capture the server time once per overview and derive the first day and last day of that UTC month. Apply `filterExpensesByDateRange` and `getTotalGroupSpending` from `src/lib/totals.ts` to the overview’s original `allExpenses`. Use the existing signed group total, so income offsets recorded spending and reimbursements are excluded. Already-recorded future-dated entries within the month count, as do recurring occurrences materialized by `getGroupExpenses`. The active recurring subscription summary remains separate.

The existing `stats-range.ts` “This month” preset uses local dates from the first through today, so it still drives only the existing Stats sections. `getMonthlyCategorySpending` uses UTC month buckets and separates positive expenses from income, but its overview payload is based on the selected range. Reusing the date filter and signed group total keeps the budget consistent across Stats ranges, including historical ranges and empty months. For example, with a $500 budget, a $575 purchase and $15 income within December total 56,000 minor units. A reimbursement and a January 1 purchase contribute zero to December. The card displays $60 over budget. Verify leap-day and December/January boundaries, signed totals, equal and exceeded amounts, unset budgets and zero-/three-decimal currencies during implementation.

**UI.** Show a major-unit input with the group currency in Edit Group. Prefill it with the existing minor-to-major conversion from `src/lib/utils.ts`. In Stats, format the amounts with `src/components/money.tsx` and show loading, error, unset and configured states. In the unset state, show current spending and an Edit Group link. With a budget, compare integer amounts using `spent > budget` and display `spent - budget` as the excess. Use text alongside warning color. Refresh the existing overview at UTC month rollover for a Stats page left open, and refetch when returning to a stale view. Existing expense edits already invalidate Stats. Display the month and UTC basis so visitors can distinguish the budget period from the range below it. See the [proposed sequence diagram](../../design/final/sequence.puml) for prefill, validation, persistence and Stats loading.

```text
Edit Group                          Stats
Monthly budget                      Monthly budget · December 2026 (UTC)
USD [ 500.00        ]               $560.00 spent of $500.00
Optional                            Over budget by $60.00
[ Save ]                            Date range [ All time ▾ ]
```
