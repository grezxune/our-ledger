---
title: AI Statement Insights
created: 2026-06-16
owner: Tommy
log:
  - 2026-06-16: Initial requirements documented for AI credit card / bank statement upload, classification, and overspending insights.
  - 2026-06-16: Implemented v1 — statement upload + AI classification, per-category overspending vs budget, optional import to ledger.
  - 2026-06-16: Switched the AI provider to OpenRouter (OpenAI-compatible); model configurable via OPENROUTER_MODEL.
---

## Problem
The household financial meeting workflow can plan expected income and recurring expenses and capture month-end balances, but it has no way to understand what actually happened on a credit card. Members must read raw statements line by line to spot where they overspent. We need an assistant that ingests a statement, classifies each transaction, and tells the household which categories ran over budget.

## Business Context
This completes the spreadsheet-replacement goal: alongside planned income/expenses, recurring subscriptions, and the monthly report, members can now upload a credit card or bank statement and immediately see categorized spend versus their plan. It differentiates Our Ledger from transaction-only tools and from static spreadsheets by adding proactive AI overspending detection.

## Goals & KPIs
- Let an authenticated entity member upload a statement (PDF, CSV, image, or text) and receive categorized transactions.
- Compare statement spend per category against the entity's planned monthly recurring expenses and flag overspending.
- Surface a short AI-written summary, top merchants, and a full transaction list for the monthly meeting.
- Optionally post classified transactions into the ledger so the monthly report "actual" totals reflect real spend.
- Keep statement analysis entity-scoped and authorized server-side; never trust client identity.

KPIs (first 90 days):
- 40%+ of active entities analyze at least one statement per month.
- 60%+ of analyzed statements surface at least one category insight.
- 0 critical authorization defects for statement data access.

## Personas/Journeys
- Household owner/member running the monthly meeting wants to know where money went.
1. Open the `Statements` entity section.
2. Upload a credit card statement and pick the statement month.
3. The assistant extracts and categorizes transactions and writes a summary.
4. Member reviews overspending categories, top merchants, and the line items.
5. Member optionally imports the transactions into the ledger to update actuals.
6. Member can delete an import (and its line items).

## Functional Requirements
### Information Architecture & Routing
- Entity navigation entry `Statements` and route `/app/entity/[id]/statements/page.tsx`.
- Upload endpoint `POST /app/api/entity/[id]/statements/analyze` (API route, server-side AI side effect).

### Upload & Classification
- Accept PDF, CSV, image, and plain-text statements up to 15MB.
- Send the file (PDF via OpenRouter's `file` part + `file-parser` plugin; image via `image_url`; CSV/text inline) to the configured OpenRouter model with the entity's existing expense categories as preferred labels.
- Use JSON-schema structured outputs (`response_format: json_schema`) to return: account name, summary, and a transaction list (date, description, merchant, category, direction, amount in cents).
- Treat purchases/fees/interest as `debit`; payments/refunds/credits as `credit`.
- Persist a `statementImports` record plus `statementTransactions` line items; compute total spend, total credits, and transaction count.

### Insights
- Aggregate debit spend per category; compare against planned monthly recurring expense totals (cadence-normalized to monthly) from the entity's most recent budget.
- Classify each category as `over`, `watch` (>=90% of plan), `under`, or `unplanned`.
- Surface overspending categories with the dollar amount and percent of budget, plus top merchants and the full transaction list.

### Ledger Import (Optional)
- Members can post a statement's classified line items into the ledger as `posted` one-off transactions (expense for debits, income for credits), tagged with the source file name.
- Imports are idempotent per statement: a statement already imported cannot be re-imported.

### Permissions & Authorization
- All reads/writes require authenticated entity membership, enforced in Convex via `authenticatedQuery`/`authenticatedMutation` + `requireMembership`.
- The API route derives identity from the NextAuth session and mints a Convex actor token; client-supplied identity is never trusted.
- Audit log on import, removal, and ledger import.

## Non-functional Requirements
- Analysis request may run up to 5 minutes (`maxDuration` on the route) for long PDFs.
- AI is disabled gracefully when `OPENROUTER_API_KEY` is unset (clear 503 message, no crash).
- Light/dark UI, mobile-first, no horizontal overflow; accessible upload and review controls.

## Security Architecture & Threat Model
- Trust boundaries: client UI untrusted; API route trusted only after NextAuth session check; Convex trusted only after membership check.
- Abuse cases: cross-entity statement reads via forged IDs; oversized/unsupported uploads; secret leakage.
- Controls: server-side membership enforcement on every statement function; file type/size validation; `OPENROUTER_API_KEY` read only server-side and never logged; audit events carry IDs and counts, not raw financial line items.

## Performance Strategy & Budgets
- Entity- and import-scoped indexes (`by_entityId`, `by_entityId_month`, `by_importId`).
- Insight aggregation runs client-side over a single import's transactions (bounded by statement size).
- Statement list and insights use reactive Convex queries; no full route reloads.

## Data & Integrations
- `statementImports` (entityId, budgetId?, month, fileName, source, status, model, accountName?, summary?, totals, transactionCount, ledgerImportedAt?, audit fields). Indexes: `by_entityId`, `by_entityId_month`.
- `statementTransactions` (importId, entityId, month, date, description, merchant?, category, direction, amountCents). Indexes: `by_importId`, `by_entityId_month`.
- OpenRouter (OpenAI-compatible) for extraction + classification; model slug configurable via `OPENROUTER_MODEL` (defaults to `anthropic/claude-sonnet-4.5`).
- Convex for storage; existing ledger `transactions` table for optional import.

## Open Questions
- Should statement files themselves be archived to S3 (via the documents pipeline) in addition to extracted data?
- Should overspending thresholds (the `watch` band) be entity-configurable?
- Should multi-month statements be split into per-month imports automatically?

## Risks & Mitigations
- Risk: misclassification by the model. Mitigation: preferred-category seeding from entity categories; full transaction list is reviewable; ledger import is opt-in.
- Risk: AI cost on large statements. Mitigation: 15MB cap; model configurable via env; analysis is user-initiated.
- Risk: sensitive statement data exposure. Mitigation: entity-scoped authorization, no raw line items in logs/audit.

## Success Metrics
- Statements analyzed per active entity.
- Share of analyzed statements with at least one overspending insight.
- Ledger-import adoption rate.
- Error rate on the analyze endpoint.

## Rollout Plan
1. Internal alpha behind `OPENROUTER_API_KEY` configuration.
2. Enable for all entities once classification quality is validated on real statements.
3. Post-launch: optional S3 archival, configurable thresholds, multi-month splitting.

## Next Steps
1. Validate classification quality across several real statement formats.
2. Consider archiving uploaded statement files to the existing document store.
3. Add trend comparison across months once multiple imports exist.
