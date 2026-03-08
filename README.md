# Oracle HCM Fusion — UI-only Timecard Automation Prototype

Overview
- UI-only Playwright prototype to fill and submit weekly timecards.
- AI is used only for reasoning (hour allocation) via a local Python stub; AI output is sanitized, structured JSON, and validated before use.

Structure
- /tests — Playwright tests (Node.js)
- /test-ui — simple static HTML timecard UI to test scenarios locally
- /ai_stub — Python Flask app that simulates AI reasoning (receives sanitized UI data, returns JSON assignment)
- /lib — helper JS modules (sanitization, validation, screenshot logger)

Security & Constraints
- No Oracle backend APIs, DB access, or schema assumptions.
- UI-only automation (Playwright) mimics real employee actions.
- PII must be sanitized before sending to AI.

Run locally
1. Start the test UI: `npx http-server test-ui -p 8080` (or serve via VS Code Live Server)
2. Start the AI stub: `python -m ai_stub.app` (see /ai_stub/README)
3. Run Playwright tests: `npx playwright test tests/timecard.spec.js --project=chromium`

See files for examples and comments.

Testing scenarios
- Use the `test-ui/timecard.html` page to load sample scenarios (button "Load Sample Scenario"). This page simulates allocations, leave and holiday days so you can exercise the full flow without touching Oracle.
- The Playwright prototype reads UI-visible allocations and sends a sanitized payload to the AI stub (`/reason`). The AI stub returns structured JSON with hour assignments.

AI safety notes
- Always sanitize UI input (remove names, identifiers, emails) before sending to any AI service.
- The agent MUST return structured JSON. The client runs a rule-based validator before applying any changes to the UI.
- Log screenshots and request/response pairs (without PII) for audit purposes.

Next steps
- Expand the AI reasoning to call a secure, audited LLM gateway (see `ai_stub/prompt_templates.py` for a safe prompt pattern).
- Add more test scenarios to `test-ui` for edge cases (allocations not summing to 100%, half-day leave, etc.).

Mapping the prototype to Oracle HCM Fusion (notes)
- Replace the `http://localhost:8080/test-ui/timecard.html` URL with the real Oracle Time Card page URL and ensure authentication is performed via the secure login steps in your environment.
- UI selectors: prefer stable `getByRole`, `data-testid` or `id` selectors if available. Avoid brittle CSS paths.
- Submit validation: for Fusion use: submit button disabled, presence of a success toast ("submitted|saved"), or navigation change. Include retries and timeouts (see `robustClick` fallback).
- If the real UI displays per-project rows for each day, you must map AI allocations to those rows — don't assume a single-hours-per-day input element.
- Do not send screenshots containing PII to an external AI service. If a screenshot is needed for debugging, strip/blur PII before sending.

Compliance and audit
- All test runs should capture: sanitized input, AI decision JSON, final screenshots, and the result (pass/fail). Store these artifacts in an audit folder (see `playwright-report/audit`).