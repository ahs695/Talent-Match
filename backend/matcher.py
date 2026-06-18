"""
Cosine similarity scoring and top-K candidate ranking.

Retrieve-then-reason design
---------------------------
Ranking all candidates with a vector similarity score is cheap: it's a single
matrix-vector multiply that runs in microseconds even for thousands of resumes.
The LLM reasoning step (agent.py) is orders of magnitude more expensive — both
in latency and cost — so it only runs on the top-K shortlist returned here.
This two-stage pattern is standard in production retrieval systems (e.g. ANN
search → reranker → LLM).

Why cosine similarity instead of Euclidean distance
----------------------------------------------------
Sentence-transformer embeddings encode *direction*, not magnitude. Two texts
with identical meaning but different lengths produce vectors that point in the
same direction but may have different norms. Cosine similarity measures the
angle between vectors (dot product of unit vectors), so it is invariant to
norm and captures semantic similarity correctly. Euclidean distance conflates
angle and magnitude and produces worse rankings for text embeddings.

Because embed_text() already returns L2-normalized vectors (norm == 1), cosine
similarity reduces to a plain dot product:
    cos(u, v) = u·v / (|u| |v|) = u·v   when |u| == |v| == 1
The normalize() call below is a defensive re-normalization in case vectors
arrive from an external source that skipped normalization.
"""

import numpy as np

from store import VectorStore


def rank_candidates(
    store: VectorStore,
    job_id: str,
    top_k: int = 5,
) -> list[dict]:
    """
    Score every stored resume against the job identified by `job_id`.

    Parameters
    ----------
    store   : VectorStore singleton that holds job and resume entries.
    job_id  : Key into the "jobs" collection.
    top_k   : Maximum number of results to return.

    Returns
    -------
    List of dicts (length ≤ top_k), sorted descending by score::

        [{"resume_id": str, "score": float, "metadata": dict}, ...]

    Raises
    ------
    KeyError if `job_id` is not found in the store.
    """
    job_entry = store.get("jobs", job_id)
    if job_entry is None:
        raise KeyError(f"Job '{job_id}' not found in store")

    resumes = store.get_all("resumes")
    if not resumes:
        return []

    # Stack resume vectors into a matrix [n_candidates, embedding_dim]
    matrix = np.stack([r["vector"] for r in resumes])   # (n, 384)
    job_vec = job_entry["vector"]                        # (384,)

    # Defensive re-normalization — cosine via dot product requires unit vectors
    matrix  = matrix  / np.linalg.norm(matrix,  axis=1, keepdims=True)
    job_vec = job_vec / np.linalg.norm(job_vec)

    # Vectorized cosine similarity: single BLAS call, no Python loop
    scores = matrix @ job_vec                            # (n,)

    # Select top-K indices in descending order without a full sort (O(n) argpartition)
    k = min(top_k, len(resumes))
    top_indices = np.argpartition(scores, -k)[-k:]
    top_indices = top_indices[np.argsort(scores[top_indices])[::-1]]

    return [
        {
            "resume_id": resumes[i]["id"],
            "score":     float(scores[i]),
            "metadata":  resumes[i]["metadata"],
        }
        for i in top_indices
    ]
