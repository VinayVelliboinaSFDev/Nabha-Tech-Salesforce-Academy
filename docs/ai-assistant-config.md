# AI Learning Assistant Configuration & Data Handling (V2.2)

## Provider modes
The AI Learning Assistant (`backend/src/modules/ai/`) is provider-abstracted:

1. **`grounded-local` (default):**
   - No external network calls or API keys required.
   - Retrieves relevant excerpts strictly from approved academy content (Interview Q&A bank + Quizzes).
   - Zero token cost (`$0.00`).
2. **`openai-compatible` (optional):**
   - Calls any OpenAI-compatible `/chat/completions` endpoint with `AbortController` timeouts (`AI_HTTP_TIMEOUT_MS`).

## Environment variables (`.env`)
```env
AI_PROVIDER=grounded-local
AI_API_KEY=
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini
AI_DAILY_QUOTA=30
AI_HTTP_TIMEOUT_MS=15000
```

## Privacy & data minimization
- **PII / secret scrubbing:** Emails, `Bearer` tokens, Salesforce Org IDs (`00D...`), and API keys (`sk-...`) are redacted before any prompt leaves the server.
- **No raw prompt storage:** `ai_usage_logs` stores only aggregate observability metadata (`provider`, `mode`, `promptChars`, `responseChars`, `estimatedTokens`, `estimatedCostUsd`, `groundedSources`, `durationMs`, `status`). Raw user questions and code snippets are **never** persisted.
- **Quotas & rate limits:** `@Throttle({ limit: 10, ttl: 60_000 })` plus a daily per-user quota (`AI_DAILY_QUOTA`, returning `429 Too Many Requests`).

## No-fake-execution policy
The system prompt and API response contract explicitly guarantee that the assistant **never** claims code was compiled or executed unless a real execution result was supplied by the caller.
