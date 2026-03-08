from flask import Flask, request, jsonify
from pydantic import BaseModel, ValidationError
from typing import List, Dict
import os

# Optional: load environment variables from a local .env file during development
try:
    from dotenv import load_dotenv
    load_dotenv()
except Exception:
    # dotenv not installed or .env file not present; continue silently
    pass

# Feature flags / keys
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')
GEMINI_ENDPOINT = os.getenv('GEMINI_ENDPOINT')
USE_REAL_LLM = os.getenv('USE_REAL_LLM', 'false').lower() in ('1', 'true', 'yes')
LLM_BACKEND = os.getenv('LLM_BACKEND', 'local')
FAIL_ON_FALLBACK = os.getenv('FAIL_ON_FALLBACK', 'false').lower() in ('1', 'true', 'yes')

print(f"AI stub env: USE_REAL_LLM={USE_REAL_LLM}, LLM_BACKEND={LLM_BACKEND}, GEMINI_ENDPOINT={'set' if GEMINI_ENDPOINT else 'unset'}")

if USE_REAL_LLM:
    try:
        from .llm_client import ask_reasoner
    except Exception:
        ask_reasoner = None
        print('Warning: LLM client failed to import; USE_REAL_LLM is set but client unavailable')

app = Flask(__name__)

# Simple Pydantic models to validate incoming sanitized UI data
class Allocation(BaseModel):
    project: str
    pct: int

class DayRow(BaseModel):
    day: str
    status: str  # 'work' | 'leave' | 'holiday'
    allocations: List[Allocation] = []

class UIData(BaseModel):
    week_start: str
    rows: List[DayRow]

# AI stub: reason about hours and return structured JSON
@app.route('/reason', methods=['POST'])
def reason():
    try:
        payload = UIData(**request.json)
    except ValidationError as e:
        return jsonify({'error': 'invalid input', 'details': e.errors()}), 400

    # If model usage is enabled and a client is available, try calling it; otherwise fall back to deterministic logic
    result = None
    if USE_REAL_LLM and 'ask_reasoner' in globals() and ask_reasoner is not None:
        try:
            sanitized = {'week_start': payload.week_start, 'rows': [
                {'day': r.day, 'status': r.status, 'allocations': [{'project': a.project, 'pct': a.pct} for a in r.allocations]} for r in payload.rows
            ]}
            model_resp = ask_reasoner(sanitized)
            # model_resp expected: { structured, meta, raw_text }
            if model_resp and isinstance(model_resp.get('structured', {}), dict) and isinstance(model_resp['structured'].get('rows', []), list):
                result = model_resp['structured']
                # attach meta for provenance
                result['_meta'] = model_resp.get('meta', {})
                # include truncated raw_text for auditing (avoid PII by design)
                rt = model_resp.get('raw_text')
                if rt:
                    result['_meta']['raw_text_preview'] = (rt[:400] + '...') if len(rt) > 400 else rt
        except Exception as e:
            # When FAIL_ON_FALLBACK is enabled, return an error instead of using deterministic logic
            print('LLM call failed:', str(e))
            if FAIL_ON_FALLBACK:
                return jsonify({'error': 'LLM call failed', 'details': str(e)}), 502
            print('Falling back to deterministic logic (FAIL_ON_FALLBACK not enabled)')

    if result is None:
        result = {'week_start': payload.week_start, 'rows': []}
        # attach meta indicating deterministic fallback
        result['_meta'] = {'source': 'fallback', 'reason': 'deterministic_logic'}
    for r in payload.rows:
        if r.status in ('leave', 'holiday'):
            result['rows'].append({'day': r.day, 'status': r.status, 'allocations': [], 'hours': 0})
            continue
        # Calculate hours per allocation: mandatory 9 hours per day
        # hours split proportionally by pct (rounded to 2 decimals). Ensure total=9
        allocations = []
        if len(r.allocations)==0:
            # no allocation info visible: assume single project 100%
            allocations=[{'project':'Unspecified', 'pct':100, 'hours':9.0}]
        else:
            hours_list=[]
            for a in r.allocations:
                h = round(9.0 * a.pct / 100.0, 2)
                hours_list.append({'project':a.project, 'pct':a.pct, 'hours':h})
            # fix rounding to ensure sum=9.0
            total = sum(x['hours'] for x in hours_list)
            diff = round(9.0 - total, 2)
            if abs(diff) >= 0.01:
                # add diff to largest allocation
                hours_list[0]['hours'] = round(hours_list[0]['hours'] + diff, 2)
            allocations = hours_list
        result['rows'].append({'day': r.day, 'status': r.status, 'allocations': allocations, 'hours':9.0})

    return jsonify(result)


@app.route('/llm-health', methods=['GET'])
def llm_health():
    """Health endpoint to verify LLM backend connectivity and basic parsing.
    Returns 200 with JSON: {ok: bool, meta: {...}} on success or 500 on failure.
    """
    if not USE_REAL_LLM:
        return jsonify({'ok': False, 'error': 'USE_REAL_LLM not enabled', 'meta': {'source': 'disabled'}}), 503

    if 'ask_reasoner' not in globals() or ask_reasoner is None:
        return jsonify({'ok': False, 'error': 'LLM client not available', 'meta': {'source': 'unavailable'}}), 500

    # Small deterministic probe (no PII) to validate LLM responds with JSON
    probe = {'week_start': 'probe', 'rows': [ { 'day': 'Mon', 'status': 'work', 'allocations': [{ 'project': 'Probe', 'pct': 100 } ] } ] }
    try:
        resp = ask_reasoner(probe, timeout=10)
        # ask_reasoner returns dict with structured/meta/raw_text when successful
        meta = resp.get('meta') if isinstance(resp, dict) else None
        structured = resp.get('structured') if isinstance(resp, dict) else None
        if not structured or not isinstance(structured.get('rows', []), list):
            return jsonify({'ok': False, 'error': 'invalid structured response', 'meta': meta}), 502
        return jsonify({'ok': True, 'meta': meta}), 200
    except Exception as e:
        return jsonify({'ok': False, 'error': str(e)}), 502

if __name__ == '__main__':
    print(f"AI stub starting. USE_REAL_LLM={USE_REAL_LLM}, GEMINI_ENDPOINT={'set' if GEMINI_ENDPOINT else 'unset'}")
    app.run(port=5001, debug=True)
