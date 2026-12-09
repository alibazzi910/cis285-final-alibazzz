# F3 Monthly Budget test results

Final audit of `feature/alibazzz-final` against the approved plan at commit `d751326`. The local app used the configured PostgreSQL database.

## Acceptance criteria

| Requirement | Check | Result |
| --- | --- | --- |
| Set or replace one budget | Save a positive amount in Edit Group, revisit Settings, and reload Stats. | PASS in Chromium. Saved values persisted across hard reloads. |
| Clear a budget and support legacy data | Send explicit null through the cleared form; reopen Stats. Confirm omission preserves a saved amount and a newly created group starts unset. | PASS. Chromium confirmed clear and reload. A newly created group started unset. Live server checks confirmed that an ordinary settings edit preserved the existing budget. |
| Compute current calendar-month spending | Check signed totals, the first and last UTC days, leap day, year rollover, empty months, reimbursement exclusion and independence from the Stats date range. | PASS. Jest covered date boundaries. A live empty group returned zero with and without a budget. Chromium confirmed that a historical range leaves the budget summary unchanged. |
| Highlight excess spending | Check below-budget remaining, exact-budget status and over-budget warning with the excess. | PASS. Chromium showed 80% used and $140 remaining at $700, 100% used and “Budget reached” at $560, and “Over budget by $60.00” at $500. |
| Reject invalid amounts | Test zero, negative, scientific notation, excessive precision and PostgreSQL integer overflow. Verify currency-specific precision and a concurrent budget/currency conflict. | PASS in Jest and the live concurrency probe. Chromium confirmed server rejection and an announced field error for excessive precision; a live server check verified clearing while changing currency. |
| Maintain equivalent overview request and query counts | Inspect the single Stats overview call and compare instrumented database work for the same group with and without a budget. | PASS. One overview HTTP request in each probe, each recording five Prisma operations. |

## Execution results

| Check | Observed result |
| --- | --- |
| `npm test` | 44 of 44 suites and 538 of 538 tests passed, zero failures, zero snapshots. The budget suite adds 14 cases per configured time zone. |
| `npm run check-types` | Exit code 0, no TypeScript diagnostics. |
| Prisma validate, deploy, and status | Schema valid and up to date with 29 migrations. The earlier deploy applied `20261209000000_add_group_monthly_budget`. Database records confirm successful application and a nullable integer `Group.monthlyBudget`. The audit redeploy reported no pending migrations. |
| `npm run seed:demo`, first and second run | Both runs succeeded. Database counts after each run were 1 group, 2 participants, 5 expenses and 9 shares. The five expense IDs were identical. The seeded budget was 50,000 USD minor units. |
| Browser route and lifecycle checks | Chromium loaded `/groups/final-demo` and `/groups/final-demo/stats` with HTTP 200, displayed the existing demo expenses, and verified save, update and removal across reloads. |
| Responsive layout and error feedback | Chromium showed one card column and one Edit Group form column at 390 px, three budget-card columns at 1,280 px, and an alert for invalid precision. |
| Rollover refresh | Advancing the Chromium clock across a UTC month boundary triggered the existing Stats overview request. Jest verified the server-side month change with an injected clock. |
| Formatting and lint | Targeted Prettier and `git diff --check` passed. `npm run lint` exited 0 with warnings. |
| Concurrent budget and currency change | A controlled PostgreSQL row lock let both live requests reach the same write. One succeeded and the other returned `CONFLICT`. The stored amount and currency were consistent and exactly one update activity was created. |
| Protected-file comparison | Existing migrations, `.devcontainer`, the approved planning diagrams and plan, and the dependency lockfile match the approved commit. The final README corrects the previously reported Codespaces typo. |

## File inventory

| File | Purpose |
| --- | --- |
| `prisma/schema.prisma` | Adds nullable `Group.monthlyBudget` in minor units. |
| `prisma/migrations/20261209000000_add_group_monthly_budget/migration.sql` | Adds the database column for existing and new groups. |
| `src/lib/schemas.ts` | Defines optional budget text and the currency snapshot. |
| `src/trpc/routers/groups/update.procedure.ts` | Requires the currency snapshot when a caller sets a budget. |
| `src/lib/api.ts` | Validates, guards and persists the budget atomically with the group update activity. |
| `src/lib/monthly-budget.ts` | Validates currency-specific minor units and calculates the UTC monthly summary. |
| `src/lib/totals.ts` | Allows the existing signed total to accept the narrower fields it reads. |
| `src/trpc/routers/groups/stats/overview.procedure.ts` | Adds the budget summary to the existing overview response. |
| `src/app/groups/[groupId]/stats/page.client.tsx` | Displays the card and schedules month-boundary refetches. |
| `src/app/groups/[groupId]/stats/monthly-budget-card.tsx` | Displays spending, budget use, remaining amount and status. |
| `src/components/group-form.tsx` | Adds budget editing and validation feedback to group settings. |
| `messages/en-US.json` | Adds the budget form, errors and Stats text. |
| `src/lib/monthly-budget.test.ts` | Covers normal and excess spending, date bounds, reimbursements, unset budgets and amount validation. |
| `src/lib/totals.test.ts` | Uses the full expense query type for existing fixtures. |
| `src/scripts/seed-demo.ts` | Upserts the deterministic demo and its sample expenses. |
| `package.json` | Exposes the demo seed command. |
| `AI_LOG.md` | Records the actual prompts, implementation, corrections and verification. |
| `docs/final/test-results.md` | Records requirements coverage, commands and test outcomes. |
| `README.md` | Documents student details, launch and demo steps, and verified results. Restores “Code” in the Codespaces instructions and retains the upstream README. |
