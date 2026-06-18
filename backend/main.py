"""
FastAPI application entry point for Talent Match.

Responsibilities:
- Define the FastAPI app and configure CORS (allow localhost:5173 for Vite dev)
- Register startup event to seed the in-memory store via sample_data.seed()
- Mount routes:
    GET  /health          — liveness check (currently the hello-world route)
    GET  /jobs            — list available job IDs from the store
    POST /upload-resume   — embed and store a new resume
    POST /match/{job_id}  — rank all stored resumes against a job, with LLM reasoning
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Talent Match API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    # TODO: call sample_data.seed() to populate in-memory store
    pass


@app.get("/health")
async def health():
    """Hello-world liveness check."""
    return {"status": "ok", "message": "Talent Match API is running"}


@app.get("/jobs")
async def list_jobs():
    """Return all available job IDs."""
    # TODO: return store.list_job_ids()
    return {"jobs": []}


@app.post("/upload-resume")
async def upload_resume():
    """Embed and store a new resume."""
    # TODO: accept ResumeUploadRequest, call embeddings.embed(), store.add_resume()
    return {"status": "not implemented"}


@app.post("/match/{job_id}")
async def match(job_id: str):
    """Rank all stored resumes against the given job and return scored results."""
    # TODO: call matcher.rank_candidates(), agent.explain_match(), return MatchResponse
    return {"status": "not implemented"}
