"""
LLM-powered reasoning agent for match explanation.

Responsibilities:
- Accept a (resume_text, job_description_text, similarity_score) tuple
- Call the Google Gemini API (google-genai SDK) with a structured prompt
- Parse the model's JSON-structured response into a human-readable
  reasoning string explaining why this candidate fits (or doesn't)
- Used by main.py after matcher.py produces ranked results
"""

from typing import Optional


async def explain_match(
    resume_text: str,
    job_text: str,
    score: float,
) -> Optional[str]:
    """
    Return an LLM-generated explanation for the candidate's match score.

    Calls Gemini with resume + JD context; expects JSON back with a
    `reasoning` field.  Returns None on failure so callers degrade gracefully.
    """
    # TODO: build prompt, call google.genai client, parse JSON response
    raise NotImplementedError
