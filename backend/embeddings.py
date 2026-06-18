"""
Embedding utilities for Talent Match.

Loads the sentence-transformer model once at module import time (eager, not lazy)
so the first request has no warm-up penalty. The model is cached in `_model` and
shared across all callers.
"""

import numpy as np
from sentence_transformers import SentenceTransformer

_model = SentenceTransformer("all-MiniLM-L6-v2")


def embed_text(text: str) -> np.ndarray:
    """Return a normalized 1-D embedding vector for `text` (shape: [384])."""
    return _model.encode(text, normalize_embeddings=True)


def embed_batch(texts: list[str]) -> np.ndarray:
    """Return a normalized 2-D embedding matrix for `texts` (shape: [n, 384])."""
    return _model.encode(texts, normalize_embeddings=True)
