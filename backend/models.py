"""
Pydantic request/response schemas for the Talent Match API.
"""

from typing import Any, Optional
from pydantic import BaseModel


# --- /ingest ---

class JobItem(BaseModel):
    id: str
    text: str
    metadata: dict[str, Any] = {}


class ResumeItem(BaseModel):
    id: str
    text: str
    metadata: dict[str, Any] = {}


class IngestRequest(BaseModel):
    jobs: list[JobItem] = []
    resumes: list[ResumeItem] = []


class IngestResponse(BaseModel):
    jobs_ingested: int
    resumes_ingested: int


# --- /jobs ---

class JobInfo(BaseModel):
    id: str
    metadata: dict[str, Any]


class JobsResponse(BaseModel):
    jobs: list[JobInfo]


# --- /match ---

class MatchRequest(BaseModel):
    job_id: str
    top_k: int = 5


class CandidateResult(BaseModel):
    resume_id: str
    score: float                    # cosine similarity from matcher (0–1)
    metadata: dict[str, Any]
    fit_score: Optional[int] = None         # 0–100 from agent
    matched_skills: list[str] = []
    missing_skills: list[str] = []
    rationale: Optional[str] = None
    verdict: Optional[str] = None


class MatchResponse(BaseModel):
    job_id: str
    results: list[CandidateResult]
