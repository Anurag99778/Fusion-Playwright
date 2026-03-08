"""
Prompt templates and helper for LLM-based reasoning (safe-patterns)
This module illustrates how to: sanitize input, craft a constrained prompt, and parse a structured JSON response.

IMPORTANT: Do NOT send PII. This file is a template and DOES NOT call any API by default.
Replace `call_model` with your organization's secure, audited model call wrapper.
"""
from typing import Dict, Any
import json

PROMPT_INSTRUCTIONS = '''
You are an assistant whose only job is to produce a strict JSON payload describing hours allocation for an employee timecard.
Rules:
- Only output valid JSON with keys: week_start, rows
- rows: array of objects with day, status (work|leave|holiday), allocations (array of {project,pct,hours}), hours (float)
- Mandatory working day hours must sum to 9.0
- Do NOT include any PII or employee identifiers
- If a day is leave or holiday, hours must be 0
- If allocations are unspecified, return a single allocation with project 'Unspecified' and pct=100
Return only the JSON object, nothing else.
'''


def craft_prompt(sanitized_ui: Dict[str, Any]) -> str:
    # sanitized_ui is expected to follow the UIData schema (no PII)
    template = PROMPT_INSTRUCTIONS + "\n\nUI_VISIBLE_DATA:\n" + json.dumps(sanitized_ui, indent=2)
    return template


# Example (pseudocode) to show how to call a model
# def call_model(prompt: str) -> str:
#     """Replace this function with the organization's secure model call.
#     Must return the model's raw text output."""
#     raise NotImplementedError()


def parse_model_output(raw_text: str) -> Dict[str, Any]:
    # The prompt instructs the model to return strict JSON. Parse safely.
    return json.loads(raw_text)


# Example usage:
# sanitized = {...}
# prompt = craft_prompt(sanitized)
# raw = call_model(prompt)
# structured = parse_model_output(raw)
# validate(structured)
