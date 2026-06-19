"""
LLM-powered match explanation using Google Gemini (google-genai SDK).

All Gemini-specific code is contained here so explain_match() can be swapped
for any other provider (OpenAI, Anthropic, local Ollama) by replacing this
file alone — callers only depend on the function signature and the returned dict.

Rate-limit handling
-------------------
The free Gemini tier caps at ~10 requests/minute. On a 429 response the SDK
raises an exception containing "429" or "RESOURCE_EXHAUSTED". We back off with
delays of 1s → 2s → 4s (three retries) before giving up on rate-limit errors.
On any other failure we retry once, then return a safe fallback dict.
"""

import logging
import time
from typing import Any, Literal

from google import genai
from google.genai import types
from pydantic import BaseModel, ValidationError

logger = logging.getLogger(__name__)

_MODEL = "gemini-2.5-flash"

# Client is created lazily on first call so load_dotenv() in main.py runs first.
_client: genai.Client | None = None


def _get_client() -> genai.Client:
    global _client
    if _client is None:
        _client = genai.Client()
    return _client

_PROMPT = """\
You are a senior technical recruiter evaluating candidate fit.

Analyze the job description and resume below, then return ONLY valid JSON with \
no markdown fences, no preamble, and no trailing text. Use exactly these keys:

- fit_score: integer 0-100 representing overall fit
- matched_skills: list of skills the candidate has that the job requires
- missing_skills: list of job-required skills the candidate lacks
- rationale: string, maximum 2 sentences explaining the fit
- verdict: exactly one of "Strong fit", "Possible fit", or "Weak fit"

Job Description:
{job_text}

Resume:
{resume_text}
"""

_FALLBACK: dict[str, Any] = {
    "fit_score": None,
    "matched_skills": [],
    "missing_skills": [],
    "rationale": "Automated analysis unavailable — the AI reasoning service could not be reached.",
    "verdict": None,
}


class MatchAnalysis(BaseModel):
    """Pydantic schema passed to Gemini as response_schema for structured output."""
    fit_score: int
    matched_skills: list[str]
    missing_skills: list[str]
    rationale: str
    verdict: Literal["Strong fit", "Possible fit", "Weak fit"]


def _is_rate_limit(exc: Exception) -> bool:
    msg = str(exc).upper()
    return "429" in msg or "RESOURCE_EXHAUSTED" in msg


def _call_api(job_text: str, resume_text: str) -> MatchAnalysis:
    prompt = _PROMPT.format(job_text=job_text, resume_text=resume_text)
    config = types.GenerateContentConfig(
        response_mime_type="application/json",
        response_schema=MatchAnalysis,
    )
    response = _get_client().models.generate_content(
        model=_MODEL,
        contents=prompt,
        config=config,
    )
    return MatchAnalysis.model_validate_json(response.text)


def _call_with_rate_limit_backoff(job_text: str, resume_text: str) -> MatchAnalysis:
    """Up to 4 attempts (original + 3 backoff steps) on 429; raises on anything else."""
    delays = [1, 2, 4]
    for i in range(len(delays) + 1):
        if i > 0:
            time.sleep(delays[i - 1])
        try:
            return _call_api(job_text, resume_text)
        except Exception as exc:
            if _is_rate_limit(exc) and i < len(delays):
                logger.warning("Rate limited (429), retrying in %ds", delays[i])
                continue
            raise


def explain_match(job_text: str, resume_text: str) -> dict:
    """
    Call Gemini to produce a structured match analysis for a job/resume pair.

    Returns a dict with keys: fit_score, matched_skills, missing_skills,
    rationale, verdict. On total failure returns _FALLBACK so callers always
    get a usable response.

    Retry policy:
      - 429 rate-limit: exponential backoff 1s → 2s → 4s (4 attempts total)
      - Any other error: one additional attempt, then fallback
    """
    for attempt in range(2):
        try:
            return _call_with_rate_limit_backoff(job_text, resume_text).model_dump()
        except Exception as exc:
            logger.warning("explain_match attempt %d failed: %s", attempt + 1, exc)

    logger.error("explain_match returning fallback after all retries")
    return dict(_FALLBACK)
