AI Stub (Python) — Purpose and Safety

Purpose
- Provide a local endpoint (/reason) that accepts sanitized UI-visible timecard data and returns a structured JSON decision (hours per day and allocation split).
- Intended for local testing and to validate the full flow without calling a cloud LLM.

Security & AI usage
- The service expects sanitized inputs only (no employee names, IDs, or PII fields).
- The service returns structured JSON only; clients must validate that JSON before using it to update UI.
- In production, call a real LLM via a secure, audited wrapper; always validate and sanitize both input and output.

Sample JSON input
{
  "week_start": "2025-09-14",
  "rows": [
    {"day":"Mon","status":"work","allocations":[{"project":"A","pct":25}]},
    {"day":"Tue","status":"leave","allocations":[]}
  ]
}

Sample JSON output
{
  "week_start":"2025-09-14",
  "rows":[
    {"day":"Mon","status":"work","allocations":[{"project":"A","pct":25,"hours":2.25}],"hours":9.0},
    {"day":"Tue","status":"leave","allocations":[],"hours":0}
  ]
}

Note: The current implementation is deterministic and rule-based; replace the reasoning with a real LLM call where needed, ensuring all the safety checks above are in place.

Environment (.env)
- Copy `.env.example` to `.env` and populate `GEMINI_API_KEY` and `GEMINI_ENDPOINT` when you want to enable real LLM calls.
- Keep `.env` out of source control (it's in `.gitignore`).
- Install additional dependencies for LLM calls: `pip install -r ai_stub/requirements.txt`.

Feature flag
- Control real model usage via `USE_REAL_LLM` (set to `true` in `.env` to enable). When disabled, the stub uses deterministic, local logic.

LLM backend options
- `LLM_BACKEND=local` (default): you can run a local model server (text-generation-webui or similar) and set `LOCAL_LLM_ENDPOINT` accordingly. This is secure and free.
- `LLM_BACKEND=hf`: use the Hugging Face Inference API. You will need to set `HF_API_KEY` and `HF_MODEL` in `.env`. Hugging Face provides a free tier (subject to limits).

Usage examples
- To use Hugging Face:
  - Set `USE_REAL_LLM=true`, `LLM_BACKEND=hf`, `HF_API_KEY=xxx`, `HF_MODEL=tiiuae/falcon-7b-instruct` in your `.env`.
- To use a local server:
  - Set `USE_REAL_LLM=true`, `LLM_BACKEND=local`, `LOCAL_LLM_ENDPOINT=http://localhost:7860` (or your server URL) in `.env`.

Fail-fast option
- `FAIL_ON_FALLBACK=true` will cause the AI stub to return an HTTP error if the configured LLM backend call fails or returns invalid data. This is useful for CI / acceptance tests when you require a real model rather than a deterministic fallback.


Health check endpoint
- Use `/llm-health` to verify connectivity and parsing for the configured LLM backend. Example:
  - curl http://localhost:5001/llm-health
  - Expected response when healthy: `{ "ok": true, "meta": { "source": "hf|local|gemini", "request_id": "..." } }`
  - If the endpoint returns `{ "ok": false, "error": "..." }` check the server logs for details (auth, connection, or parsing errors).
