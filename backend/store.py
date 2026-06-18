"""
In-memory vector store for resumes and job descriptions.

Responsibilities:
- Maintain two dicts: one for resume vectors, one for JD vectors,
  keyed by their respective IDs
- Expose add_resume(), add_job(), get_resume_vectors(), get_job_vector()
- No persistence — data lives only for the lifetime of the server process
- Populated at startup from sample_data.py and updated via API uploads
"""

import numpy as np
from typing import Optional

_resumes: dict[str, np.ndarray] = {}
_jobs: dict[str, np.ndarray] = {}
_resume_texts: dict[str, str] = {}
_job_texts: dict[str, str] = {}


def add_resume(candidate_id: str, text: str, vector: np.ndarray) -> None:
    """Store a resume's text and embedding vector."""
    # TODO: implement
    raise NotImplementedError


def add_job(job_id: str, text: str, vector: np.ndarray) -> None:
    """Store a job description's text and embedding vector."""
    # TODO: implement
    raise NotImplementedError


def get_resume_vectors() -> dict[str, np.ndarray]:
    """Return all stored resume vectors."""
    return _resumes.copy()


def get_job_vector(job_id: str) -> Optional[np.ndarray]:
    """Return the embedding vector for a given job ID, or None."""
    return _jobs.get(job_id)


def list_job_ids() -> list[str]:
    """Return all stored job IDs."""
    return list(_jobs.keys())
