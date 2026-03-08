// Lightweight AI client wrapper for the Playwright tests. For prototype purposes it posts to the local stub.
// In production replace `AI_ENDPOINT` with a secured model gateway and ensure audit logs and rate limiting.

export const AI_ENDPOINT = process.env.AI_ENDPOINT || 'http://localhost:5001/reason';

export async function sendToAI(sanitizedPayload, page) {
  // Ensure payload has no PII and matches expected schema
  // (sanitization performed earlier in the test)
  const resp = await page.request.post(AI_ENDPOINT, { data: sanitizedPayload, timeout: 120_000 });
  if (resp.status() !== 200) {
    const text = await resp.text();
    throw new Error('AI service error: ' + text);
  }
  const json = await resp.json();
  return json;
}
