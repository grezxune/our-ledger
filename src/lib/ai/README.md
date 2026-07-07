# AI

Server-only helpers for AI features, backed by [OpenRouter](https://openrouter.ai) (OpenAI-compatible gateway).

- `openrouter.ts` — `createStructuredCompletion()` calls OpenRouter's chat completions endpoint with a JSON schema and returns the model's JSON output. Exposes the default statement model (`OPENROUTER_MODEL`, defaulting to `anthropic/claude-sonnet-4.5`) and `isAiConfigured()` for graceful degradation when `OPENROUTER_API_KEY` is unset.
- `statement-classifier.ts` — `classifyStatement()` sends a credit card / bank statement (PDF, image, CSV, or text) to OpenRouter with the entity's expense categories and returns structured, categorized transactions.

These modules import `server-only` and must never be imported into client components. Statement classification is invoked from the `/api/entity/[id]/statements/analyze` route. The model is configurable via `OPENROUTER_MODEL` — use any multimodal model slug from https://openrouter.ai/models.
