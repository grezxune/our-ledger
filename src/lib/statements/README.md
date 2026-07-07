# Statements

Pure, framework-free helpers for AI statement insights (safe to use in both client components and tests).

- `insights.ts` — `buildStatementInsights()` aggregates classified statement line items into per-category spend, compares each category against the planned monthly budget, classifies it (`over` / `watch` / `under` / `unplanned`), and surfaces overspending categories and top merchants.

See `prds/ai-statement-insights.md` for the full feature spec. The server classification + persistence path lives in `src/lib/ai/` and `convex/statements/`.
