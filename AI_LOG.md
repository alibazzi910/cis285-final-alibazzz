# AI log — F3 Monthly Budget

## Actual prompt

```text
You are working in my CIS 285 final project repository, cis285-final-alibazzz, on branch feature/alibazzz-final.

My chosen feature is F3 — Monthly Budget.

Inspect the existing repository thoroughly before making changes. This phase is planning and documentation ONLY. Do not implement the feature, modify application code, create branches, commit, or push. Do not modify .devcontainer or existing Prisma migrations.

Create the following files:

1. design/final/architecture.puml — PlantUML component diagram showing the existing browser, Next.js pages, React components, tRPC routers, shared library logic, Prisma and PostgreSQL. Show relationships and dependencies using actual repository paths.

2. design/final/data-model.puml — PlantUML class diagram based on the existing prisma/schema.prisma. Include every model, main fields and types, all enums, relationships and multiplicities. Include Group, Participant, Expense, ExpensePaidFor, Category, ExpenseDocument, RecurringExpenseLink and Activity.

3. docs/final/feature-plan.md — A 2–3 page feature plan containing:
- Existing system: explain both diagrams and trace an add-expense request from the React form through tRPC and validation to PostgreSQL, naming actual files.
- Existing code I will change: list actual file paths and explain their responsibilities.
- Requirements: 3–5 functional requirements with Given/When/Then acceptance criteria, one nonfunctional requirement and out-of-scope items.
- Design: database field, proposed migration name, tRPC procedures, server-side validation, UI changes and a UI sketch. Reference the sequence diagram.

The monthly budget feature must allow a group to set one monthly budget amount. The Stats page must display current calendar month spending against that budget and highlight when spending exceeds the budget. Use existing currency and monetary storage conventions. Inspect existing monthly-spending and stats-range logic for reuse. Consider reimbursement exclusion, date boundaries, validation and backward compatibility.

4. design/final/sequence.puml — PlantUML sequence diagram showing the proposed feature flow from UI through tRPC to Prisma.

5. AI_LOG.md — Record this actual prompt, the baseline verification (42 suites and 510 tests passed), the AI-generated outputs and key design decisions. Do not fabricate test results or AI reviews.

Review all documentation against the actual source code and the requirements above. Report all created files, proposed implementation changes and any concerns. Do not start implementation. Do not commit or push.
```

## Baseline verification

Before creating the documentation, Codex confirmed the working tree was clean on `feature/alibazzz-final` and ran `npm test -- --runInBand`. Jest reported 42 of 42 suites and 510 of 510 tests passed across two projects, with zero snapshots.

## AI-generated outputs

- [Architecture diagram](design/final/architecture.puml) documents the current Next.js, React, tRPC and Prisma request path.
- [Data model diagram](design/final/data-model.puml) records the current Prisma models, enums and relationships.
- [Feature plan](docs/final/feature-plan.md) traces expense creation and specifies the proposed implementation, acceptance criteria and UI.
- [Sequence diagram](design/final/sequence.puml) traces proposed budget editing and Stats loading.
- This log records the prompt, baseline and decisions. Codex reviewed the documents against repository source. No independent AI review was performed.

## Design decisions

- Store one nullable budget on the group using existing minor-unit conventions. Omission preserves the amount and explicit null clears it.
- Use existing group settings procedures and extend the existing Stats overview response. Calculate the budget summary from already-loaded expenses without adding a query.
- Use the full current UTC calendar month independent of the Stats selector. The signed group total excludes reimbursements and lets recorded income offset spending.
- Validate precision server-side against group currency metadata. Require clearing a configured budget when changing the currency code to avoid silently reinterpreting it.
- Show the comparison and a text warning on Stats. Retain support for legacy groups with no budget.

## Actual second-pass prompt

```text
Perform a strict second-pass review of the five planning documents you just created. Treat this as a graded university software engineering final project.

Verify the following:

- Architecture diagram accurately represents the existing application and its dependencies.
- Data model diagram matches the existing Prisma schema, including relationships, multiplicities, fields and enums.
- Feature plan includes 3–5 functional requirements with Given/When/Then acceptance criteria, a nonfunctional requirement, out-of-scope items, actual source file paths and a UI sketch.
- Sequence diagram accurately represents the proposed monthly budget feature.
- AI_LOG.md accurately documents our actual prompts, outputs, decisions and verification results.
- All PlantUML diagrams are syntactically valid. Attempt to render them using a temporary renderer without modifying project dependencies.
- Monthly budget calculations account for currency units, calendar month boundaries, reimbursements, unset budgets and over-budget conditions.

Correct any deficiencies you discover in the documentation.

Do not modify application code, existing migrations or .devcontainer. Do not commit or push.

Provide a detailed review report showing each file, whether it passes, what was corrected and any remaining issues. Do not claim that any verification passed unless you actually performed it.
```

## Second-pass changes and verification

- Codex traced the group layout, current-group context, tRPC initialization and group procedures against the source. The architecture diagram now shows those dependencies and separates client-side date selection from server-side aggregation.
- Codex checked fields, enums and relation cardinalities against the Prisma schema. The data model diagram now names both ends of its relations and records the composite key and cascade directions.
- The plan and sequence now specify the currency context supplied when setting a budget, the transactional update with its activity record, and explicit outcomes for unset, reached and exceeded budgets. They also cover refreshing an open Stats page at UTC month rollover. The budget and spending values use the same currency snapshot.
- Jest was rerun with `npm test -- --runInBand` and reported 42 of 42 suites and 510 of 510 tests passed across two projects, with zero snapshots. A separate inline check ran the existing date-filter, signed-total and currency helpers against the December example, the empty total, and USD, JPY, KWD and custom minor-unit conversions. These checks exercise the baseline and existing helpers. The proposed feature is documented only.
- PlantUML 1.2025.10 checked the syntax of all three source files. Rendering with the default layout engine initially stopped because Graphviz was unavailable. All three diagrams rendered to SVG from temporary copies with PlantUML's bundled Smetana layout enabled. Java, PlantUML and render outputs were kept under `/tmp`. Project dependencies were untouched.

## Actual implementation prompt

```text
Proceed with the implementation phase of my CIS 285 final project, F3 — Monthly Budget.

First, read the approved planning documents and verify that they have been committed on branch feature/alibazzz-final.

Implement the feature according to the approved feature plan and the existing repository architecture.

**Implementation requirements:**

- Update the Prisma schema and create a new migration without modifying existing migrations.
- Allow users to set, update and remove a group's monthly budget.
- Implement the necessary tRPC procedures with server-side Zod validation.
- Follow existing currency and monetary storage conventions.
- Calculate spending for the current calendar month, excluding reimbursements.
- Display monthly spending, budget, percentage used and remaining budget on the Stats page.
- Clearly highlight when spending exceeds the budget.
- Handle unset budgets, empty months, invalid inputs and existing groups.
- Ensure the Stats page refreshes correctly after budget changes.
- Match the application's existing design, components and responsive layout.

**Testing requirements:**

- Add at least three meaningful Jest unit tests.
- Cover normal spending, overspending, month boundaries, reimbursement exclusions, invalid budget inputs and unset budgets wherever applicable.
- Create the required idempotent seed:demo script with a deterministic group ID of final-demo and representative expenses that demonstrate the feature.
- Verify that running the demo seed multiple times does not duplicate data.
- Run npm test and npm run check-types.
- Apply and verify the new database migration.
- Verify the feature through the running application where possible.
- Document actual testing results and any unresolved issues.

Update AI_LOG.md with this actual prompt, implementation decisions, generated changes, verification results and any corrections.

Keep the implementation focused on the approved feature. Do not introduce unnecessary dependencies, unrelated refactoring or additional features.

Do not modify .devcontainer or existing migrations. Do not commit, push or merge anything yet.

At completion, provide a detailed report of all changed files, implemented functionality, migration status, test results and remaining issues. Never claim a test or verification passed unless it was actually performed.
```

## Implementation changes and decisions

Codex confirmed that all five planning files were tracked at commit `d751326` on `feature/alibazzz-final` and read the approved plan and diagrams before editing.

- `prisma/schema.prisma` and `prisma/migrations/20261209000000_add_group_monthly_budget/migration.sql` add a nullable integer to the group. Existing groups can keep a null budget. The amount uses the same minor units as expenses.
- `src/lib/schemas.ts`, `src/lib/monthly-budget.ts`, and `src/trpc/routers/groups/update.procedure.ts` validate decimal text, support period and comma decimal separators, and require a currency snapshot when setting a budget. Currency precision, positivity, and the PostgreSQL integer limit are checked server-side.
- `src/lib/api.ts` preserves a budget when the update omits the field, clears it for explicit null, and guards writes against stale currency and budget values. Updates that change the currency code require the resulting budget to be unset. The activity write shares the transaction with the guarded group and participant changes.
- `src/lib/totals.ts` accepts the amount and reimbursement fields that its signed total needs. The budget helper and `src/trpc/routers/groups/stats/overview.procedure.ts` reuse the full expense list already read for Stats. UTC date bounds include the entire month. Income offsets spending and reimbursements are excluded. The same group read supplies the currency shown on the card.
- `src/components/group-form.tsx` adds the budget field to Edit Group. The existing edit flow invalidates the group queries after a successful save. The Stats client and `monthly-budget-card.tsx` display spending, budget, percentage used, remaining amount and over-budget status, and refresh the existing overview at UTC month rollover. `messages/en-US.json` supplies localized copy through the app's existing English fallback.
- `src/scripts/seed-demo.ts` and the new `npm run seed:demo` script upsert the `final-demo` fixture. The five expenses include a reimbursement, income and a prior-month expense. Running the seed restores the seeded budget and refreshes fixture dates for the current UTC month using deterministic IDs.
- `src/lib/monthly-budget.test.ts` adds 14 Jest cases per configured time zone. The first type check exposed that the existing totals test inferred its full fixture from the narrowed total helper. `src/lib/totals.test.ts` now uses the underlying expense query type.

## Implementation verification

- `npm test` finished with **44 of 44 suites and 538 of 538 tests passed** across both Jest time zones. `npm run check-types` passed after the fixture-type correction. A targeted Prettier check passed. `npm run lint` exited successfully with warnings, including the existing React Hook Form compatibility warning in the group editor.
- `prisma migrate deploy` applied `20261209000000_add_group_monthly_budget` to the configured local PostgreSQL database. `prisma migrate status` reported all 29 migrations up to date. PostgreSQL's information schema confirmed that the new column is a nullable integer.
- Two consecutive `npm run seed:demo` runs each produced one group with ID `final-demo`, two participants, five expenses, nine shares, a 50,000-minor-unit budget and 56,000 minor units in current-month spending. The count checks queried PostgreSQL after each run.
- Against the running Next.js application, tRPC requests verified date-range independence, invalid amounts, missing and stale currency context, rejection of a currency-code change with a set budget, preserving the budget on omission, and updating, clearing and setting the budget.
- Headless Chromium exercised Stats and Edit Group at a 390-pixel viewport. It verified the $60 over-budget warning and 112% used, a historical Stats range, rejection of excess decimal precision, saving a $700 budget with 80% used and $140 remaining, clearing the budget, and setting it again through the Stats link. Loading temporary libraries from `/tmp` resolved the initial Chromium startup error. The first UI run timed out during the initial Settings navigation. The rerun passed with a longer assertion timeout.
- Prisma instrumentation counted five operations for the same Stats overview with and without a budget. The demo was restored to its seeded $500 budget. UTC month and year boundaries were tested in Jest. The live browser test did not wait for an actual UTC month transition.
- No project dependencies, original migrations, or `.devcontainer` files changed. A separate `README.md` edit appeared during the run and was left as found. No commit, push, or merge was performed.

## Actual final audit prompt

```text
Perform a final implementation audit against the CIS 285 final project requirements and the approved F3 Monthly Budget feature plan.

Verify and report:

1. Every functional and nonfunctional requirement from the feature plan.
2. All new and modified files and their purpose.
3. Prisma schema changes and successful application of the new migration.
4. At least three new meaningful Jest unit tests.
5. Complete npm test results, including total tests, suites and failures.
6. Complete npm run check-types results.
7. Successful execution of npm run seed:demo twice, confirming no duplicate records.
8. Accessibility of /groups/final-demo and its Stats page.
9. Budget creation, updating, removal, overspending warnings and persistence after refreshing.
10. Responsive layout and invalid input handling.
11. Completion of the required test results table.
12. Accuracy and completeness of AI_LOG.md.
13. Inspect the existing README.md edit and explain what changed.

Review the implementation for bugs, unnecessary complexity, security issues and potential regressions. Correct any deficiencies.

Verify that existing migrations, .devcontainer and unrelated application functionality remain unchanged.

At the end, provide a concise PASS/FAIL checklist with actual test counts and any remaining blockers.

Do not commit, push or merge yet.
```

## Final audit corrections and results

- Fixed the UTC rollover timer to reschedule independently of the refetch result. At mobile width, the shared form fields inherited a two-column span. The Edit Group grid now stays one column on mobile, and the budget field announces validation errors through its alert.
- The final run of `npm test` passed 44 of 44 suites and 538 of 538 tests with zero failures and zero snapshots. `npm run check-types` exited 0 with no diagnostics. Targeted formatting checks passed, and lint exited 0 with warnings.
- Prisma validated the schema, confirmed all 29 migrations were current, and had no pending migrations on redeploy. PostgreSQL confirmed the F3 migration record and the nullable integer column. The two fresh seed runs returned identical counts and IDs.
- Chromium exercised the demo routes, mobile and desktop layout, invalid precision, budget creation, update, removal, overspending, exact-budget status and hard-reload persistence. The first probe encountered the app's existing participant-selection dialog. The rerun completed that dialog, and the final browser run passed. An emulated UTC rollover triggered a new overview request.
- The concurrent write probe produced one conflict, one successful write and one activity record. Instrumented HTTP responses counted five Prisma operations with and without a budget. Existing group creation, expenses display and saving unrelated group settings were also exercised.
- The [test results table](docs/final/test-results.md) contains the requirement checks, observed outcomes and file inventory. The independent README edit is a one-line typo changing “Code” to “Co111de” in the GitHub Codespaces instructions. It was preserved. No commit, push or merge was made.

## Actual documentation finalization prompt

```text
Finalize the documentation for my CIS 285 final project.

Update README.md to satisfy the professor's final project requirements. Correct the existing "Co111de" typo back to "Code".

Include:

- Student: Ali Bazzi
- Uniqname: alibazzz
- Selected feature: F3 — Monthly Budget
- Feature description and functionality
- Instructions for launching the application in a fresh GitHub Codespace
- Instructions for running the demo seed
- Instructions for accessing /groups/final-demo and demonstrating the monthly budget feature
- Commands for running tests and type checking
- Actual test results
- Links to the architecture diagram, data model diagram, sequence diagram, feature plan and AI_LOG.md
- A clearly marked placeholder for the demonstration video URL

Preserve the original license and relevant upstream documentation.

Ensure the required test results table is complete and AI_LOG.md includes our latest audit and corrections.

Run final verification and provide a compact summary, no longer than 20 lines, containing:

- Total Jest tests passed
- Total Jest suites passed
- Type-check result
- Lint result
- Migration status
- Demo seed idempotency result
- Browser verification result
- Outstanding blockers
- Git working tree status

Do not commit, push or merge yet.
```

## Submission documentation verification

- The README identifies Ali Bazzi (`alibazzz`) and F3 Monthly Budget. It restores the **Code** menu label, documents fresh Codespace setup and the seeded demo, links the project artifacts, and leaves a marked placeholder for the demonstration video URL. The upstream README section and MIT License match the committed versions.
- The final documentation run again reported 538 of 538 Jest tests and 44 of 44 suites passed, with zero failures. TypeScript exited 0 without diagnostics. Lint exited 0 with warnings.
- Prisma validated the schema and reported all 29 migrations up to date. The two demo seed runs produced identical group and expense IDs and counts of one group, two participants, five expenses, and nine shares. The database check confirmed the applied F3 migration and nullable integer budget column.
- Chromium passed the final rerun on the local app, including both demo routes, mobile and desktop layouts, invalid precision, update and removal, the over-budget and exact-budget states, persistence after hard reload, and a refetch during a simulated UTC rollover. The demo ended at its seeded $500 budget.
- README links and the six acceptance rows in the test results table were verified. The demonstration video URL remains the outstanding submission item. No commit, push, or merge was made.
