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

import re
import uuid
from io import BytesIO
from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.responses import Response
from fastapi.middleware.cors import CORSMiddleware

import sample_data
from agent import explain_match
from matcher import rank_candidates
from models import (
    AddJobRequest,
    AddResumeRequest,
    CandidateResult,
    IngestRequest,
    IngestResponse,
    JobCreated,
    JobInfo,
    JobsResponse,
    MatchRequest,
    MatchResponse,
    ResumeCreated,
    ResumeInfo,
    ResumesResponse,
    ResumeUploadResponse,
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
    return {
        "status": "ok",
        "jobs": vector_store.count("jobs"),
        "resumes": vector_store.count("resumes"),
    }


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


def _make_id(label: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", label.lower()).strip("-")[:40]
    return f"{slug}-{uuid.uuid4().hex[:6]}"


@app.post("/jobs/add", response_model=JobCreated, status_code=201)
def add_job(body: AddJobRequest):
    job_id = _make_id(body.title)
    metadata = {"title": body.title, **body.metadata}
    vector_store.add("jobs", job_id, body.text, metadata)
    return JobCreated(id=job_id, title=body.title, metadata=metadata)


_MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB
_ALLOWED_EXTENSIONS = {".pdf", ".txt", ".docx"}


def _extract_text(content: bytes, ext: str) -> str:
    if ext == ".txt":
        return content.decode("utf-8", errors="replace")
    if ext == ".pdf":
        import pypdf
        reader = pypdf.PdfReader(BytesIO(content))
        text = "\n".join(page.extract_text() or "" for page in reader.pages)
        if not text.strip():
            raise HTTPException(
                status_code=422,
                detail="PDF appears to be scanned or image-only — no extractable text found.",
            )
        return text
    if ext == ".docx":
        import docx
        doc = docx.Document(BytesIO(content))
        return "\n".join(p.text for p in doc.paragraphs)
    raise HTTPException(status_code=415, detail=f"Unsupported file type: {ext}")


@app.post("/resumes/upload", response_model=ResumeUploadResponse, status_code=201)
async def upload_resume(
    file: UploadFile = File(...),
    name: str | None = Form(None),
    years_experience: int | None = Form(None),
):
    ext = Path(file.filename or "").suffix.lower()
    if ext not in _ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported file type '{ext}'. Allowed: {', '.join(sorted(_ALLOWED_EXTENSIONS))}",
        )
    content = await file.read()
    if len(content) > _MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File too large ({len(content) // 1024} KB). Maximum allowed is 5 MB.",
        )
    text = _extract_text(content, ext)
    display_name = (name.strip() if name and name.strip() else None) or Path(file.filename).stem
    resume_id = _make_id(display_name)
    metadata: dict = {"name": display_name, "source_file": file.filename}
    if years_experience is not None:
        metadata["years_experience"] = years_experience
    vector_store.add("resumes", resume_id, text, metadata)
    return ResumeUploadResponse(id=resume_id, name=display_name, text_length=len(text), metadata=metadata)


@app.post("/resumes/add", response_model=ResumeCreated, status_code=201)
def add_resume(body: AddResumeRequest):
    resume_id = _make_id(body.name)
    metadata = {"name": body.name, **body.metadata}
    vector_store.add("resumes", resume_id, body.text, metadata)
    return ResumeCreated(id=resume_id, name=body.name, metadata=metadata)


@app.get("/resumes", response_model=ResumesResponse)
def list_resumes():
    entries = vector_store.get_all("resumes")
    return ResumesResponse(
        resumes=[
            ResumeInfo(
                id=e["id"],
                name=e["metadata"].get("name", e["id"]),
                metadata=e["metadata"],
            )
            for e in entries
        ]
    )


@app.delete("/jobs/{job_id}", status_code=204)
def delete_job(job_id: str):
    if not vector_store.delete("jobs", job_id):
        raise HTTPException(status_code=404, detail=f"Job '{job_id}' not found")
    return Response(status_code=204)


@app.delete("/resumes/{resume_id}", status_code=204)
def delete_resume(resume_id: str):
    if not vector_store.delete("resumes", resume_id):
        raise HTTPException(status_code=404, detail=f"Resume '{resume_id}' not found")
    return Response(status_code=204)


@app.post("/seed")
def seed():
    """Ingest built-in sample data so the demo works with one click."""
    counts = sample_data.seed()
    return counts
