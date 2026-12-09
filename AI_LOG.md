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
