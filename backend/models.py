"""
Pydantic request/response schemas for the Talent Match API.

Defines:
- ResumeUploadRequest: raw resume text submitted by the user
- JobDescriptionRequest: job description text or ID for matching
- MatchResult: a single candidate's score and reasoning
- MatchResponse: ranked list of MatchResults returned to the frontend
"""

from pydantic import BaseModel
from typing import Optional


class ResumeUploadRequest(BaseModel):
    text: str
    candidate_id: Optional[str] = None


class JobDescriptionRequest(BaseModel):
    job_id: str


class MatchResult(BaseModel):
    candidate_id: str
    score: float
    reasoning: Optional[str] = None


class MatchResponse(BaseModel):
    job_id: str
    results: list[MatchResult]
