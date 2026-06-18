"""
FastAPI application entry point for Talent Match.

Routes:
    GET  /health   — liveness check
    POST /ingest   — embed and store jobs + resumes in bulk
    GET  /jobs     — list ingested jobs
    POST /match    — rank candidates against a job with LLM reasoning
    POST /seed     — load built-in sample data (one-click demo)
"""

from dotenv import load_dotenv
load_dotenv()  # must run before any module that reads env vars (e.g. agent.py)

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

import sample_data
from agent import explain_match
from matcher import rank_candidates
from models import (
    CandidateResult,
    IngestRequest,
    IngestResponse,
    JobInfo,
    JobsResponse,
    MatchRequest,
    MatchResponse,
)
from store import vector_store

app = FastAPI(title="Talent Match API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "message": "Talent Match API is running"}


@app.post("/ingest", response_model=IngestResponse)
def ingest(body: IngestRequest):
    """Embed and store a batch of jobs and/or resumes."""
    for job in body.jobs:
        vector_store.add("jobs", job.id, job.text, job.metadata)
    for resume in body.resumes:
        vector_store.add("resumes", resume.id, resume.text, resume.metadata)
    return IngestResponse(
        jobs_ingested=len(body.jobs),
        resumes_ingested=len(body.resumes),
    )


@app.get("/jobs", response_model=JobsResponse)
def list_jobs():
    """Return all ingested job IDs and their metadata."""
    entries = vector_store.get_all("jobs")
    return JobsResponse(
        jobs=[JobInfo(id=e["id"], metadata=e["metadata"]) for e in entries]
    )


@app.post("/match", response_model=MatchResponse)
def match(body: MatchRequest):
    """
    Rank all stored resumes against a job, then call the LLM on each shortlisted
    candidate.  Returns results sorted by cosine similarity (descending).
    """
    job_entry = vector_store.get("jobs", body.job_id)
    if job_entry is None:
        raise HTTPException(status_code=404, detail=f"Job '{body.job_id}' not found")

    shortlist = rank_candidates(vector_store, body.job_id, top_k=body.top_k)

    results = []
    for candidate in shortlist:
        resume_entry = vector_store.get("resumes", candidate["resume_id"])
        reasoning = explain_match(job_entry["text"], resume_entry["text"])
        results.append(CandidateResult(
            resume_id=candidate["resume_id"],
            score=candidate["score"],
            metadata=candidate["metadata"],
            fit_score=reasoning.get("fit_score"),
            matched_skills=reasoning.get("matched_skills", []),
            missing_skills=reasoning.get("missing_skills", []),
            rationale=reasoning.get("rationale"),
            verdict=reasoning.get("verdict"),
        ))

    return MatchResponse(job_id=body.job_id, results=results)


@app.post("/seed")
def seed():
    """Ingest built-in sample data so the demo works with one click."""
    counts = sample_data.seed()
    return counts
