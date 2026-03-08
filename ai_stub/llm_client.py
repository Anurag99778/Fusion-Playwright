"""Lightweight LLM client supporting two backends:
- local: a local text-generation server (e.g. text-generation-webui or other HTTP server)
- hf: Hugging Face Inference API (has a free tier / community access depending on account)

Security: only send sanitized UI (no PII). This module expects sanitized input.
"""
import os
import json
import logging
import requests
import time
import uuid
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from .prompt_templates import craft_prompt, parse_model_output

logger = logging.getLogger(__name__)

LLM_BACKEND = os.getenv('LLM_BACKEND', 'local')
HF_API_KEY = os.getenv('HF_API_KEY')
HF_MODEL = os.getenv('HF_MODEL')
LOCAL_LLM_ENDPOINT = os.getenv('LOCAL_LLM_ENDPOINT')

# Retries for transient errors
@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=1, max=8), retry=retry_if_exception_type(Exception))
def call_hf(prompt: str, timeout: int = 30):
    if not HF_API_KEY or not HF_MODEL:
        raise RuntimeError('HF_API_KEY or HF_MODEL not configured')
    url = f'https://api-inference.huggingface.co/models/{HF_MODEL}'
    headers = {
        'Authorization': f'Bearer {HF_API_KEY}',
        'Content-Type': 'application/json'
    }
    payload = {
        'inputs': prompt,
        'options': {'use_cache': False},
        'parameters': {'max_new_tokens': 512}
    }
    resp = requests.post(url, headers=headers, json=payload, timeout=timeout)
    resp.raise_for_status()
    # HF returns a list with generated_text or an object dependending on model
    try:
        data = resp.json()
        # For many models HF returns [{'generated_text': '...'}]
        if isinstance(data, list) and len(data) and isinstance(data[0], dict) and 'generated_text' in data[0]:
            return data[0]['generated_text']
        # Some endpoints return {'generated_text': '...'} or {'text': '...'}
        if isinstance(data, dict):
            for key in ('generated_text', 'text', 'output'):
                if key in data:
                    return data[key]
        # Otherwise try to return a string representation
        return json.dumps(data)
    except Exception as e:
        logger.exception('Failed to parse HF response')
        raise

@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=1, max=8), retry=retry_if_exception_type(Exception))
def call_local(prompt: str, timeout: int = 30):
    if not LOCAL_LLM_ENDPOINT:
        raise RuntimeError('LOCAL_LLM_ENDPOINT not configured')
    # Expect the local server to accept a JSON body and return text in a known field
    # Adapt this to your local server's API (text-generation-webui, etc.)
    url = LOCAL_LLM_ENDPOINT.rstrip('/') + '/generate'
    payload = {'prompt': prompt, 'max_new_tokens': 512}
    resp = requests.post(url, json=payload, timeout=timeout)
    resp.raise_for_status()
    data = resp.json()
    # Example webui formats: { 'results': [{'text': '...'}] }
    if isinstance(data, dict) and 'results' in data and isinstance(data['results'], list) and data['results']:
        return data['results'][0].get('text', '')
    if isinstance(data, dict) and 'text' in data:
        return data['text']
    return json.dumps(data)


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=1, max=8), retry=retry_if_exception_type(Exception))
def call_gemini(prompt: str, timeout: int = 30):
    # Uses GEMINI_ENDPOINT and GEMINI_API_KEY environment variables
    gemini_endpoint = os.getenv('GEMINI_ENDPOINT')
    gemini_key = os.getenv('GEMINI_API_KEY')
    if not gemini_endpoint or not gemini_key:
        raise RuntimeError('GEMINI_ENDPOINT or GEMINI_API_KEY not configured')
    # Append key as query param if endpoint expects API key
    url = gemini_endpoint
    if '?' in url:
        url = f"{url}&key={gemini_key}"
    else:
        url = f"{url}?key={gemini_key}"
    payload = {'prompt': {'text': prompt}, 'maxOutputTokens': 800}
    resp = requests.post(url, json=payload, timeout=timeout)
    resp.raise_for_status()
    data = resp.json()
    # Try to extract text from common fields
    if isinstance(data, dict):
        # Google Generative API returns 'candidates' or 'outputs'
        for key in ('candidates','outputs','responses','choices'):
            if key in data and isinstance(data[key], list) and len(data[key]):
                first = data[key][0]
                for tkey in ('output','content','text','message'):
                    if isinstance(first, dict) and tkey in first:
                        return first[tkey] if isinstance(first[tkey], str) else json.dumps(first[tkey])
        # Fallback: try to stringify
        return json.dumps(data)
    return str(data)


def ask_reasoner(sanitized_ui: dict, timeout: int = 30):
    prompt = craft_prompt(sanitized_ui)
    logger.info('LLM ask_reasoner using backend=%s', LLM_BACKEND)

    raw_text = None
    start = time.time()
    request_id = str(uuid.uuid4())
    backend_used = LLM_BACKEND
    try:
        if LLM_BACKEND == 'hf':
            raw_text = call_hf(prompt, timeout=timeout)
        elif LLM_BACKEND == 'local':
            raw_text = call_local(prompt, timeout=timeout)
        elif LLM_BACKEND == 'gemini':
            raw_text = call_gemini(prompt, timeout=timeout)
        else:
            raise RuntimeError('Unsupported LLM_BACKEND: ' + LLM_BACKEND)
        duration_ms = int((time.time() - start) * 1000)
        logger.info('LLM request_id=%s backend=%s duration_ms=%d', request_id, backend_used, duration_ms)
        # Try to parse strict JSON from the model output
        structured = parse_model_output(raw_text)
        meta = {'source': backend_used, 'request_id': request_id, 'duration_ms': duration_ms}
        return {'structured': structured, 'meta': meta, 'raw_text': raw_text}
    except Exception as e:
        duration_ms = int((time.time() - start) * 1000)
        logger.exception('LLM call failed for request_id=%s backend=%s err=%s', request_id, backend_used, str(e))
        # Bubble up to allow caller to fallback to deterministic logic, but include metadata
        raise
