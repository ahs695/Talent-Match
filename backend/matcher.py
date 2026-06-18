"""
Cosine similarity scoring and top-K candidate ranking.

Responsibilities:
- Given a job embedding vector and the full resume vector store,
  compute pairwise cosine similarities
- Return the top-K (candidate_id, score) pairs sorted by descending score
- Pure numeric logic; no I/O, no model calls — depends on store.py and
  embeddings.py for data, not on any external service
"""

import numpy as np


def rank_candidates(job_vector: np.ndarray, top_k: int = 10) -> list[tuple[str, float]]:
    """
    Score all stored resumes against job_vector and return the top-K.

    Returns a list of (candidate_id, cosine_similarity) tuples, highest first.
    """
    # TODO: load resume vectors from store, compute dot products (vectors are
    # already normalized), sort descending, slice top_k
    raise NotImplementedError
