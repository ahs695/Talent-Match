"""
Embedding utilities for Talent Match.

Responsibilities:
- Load a sentence-transformer model once at startup (cached globally)
- Expose an `embed(text: str) -> np.ndarray` function that returns a
  normalized 1-D embedding vector for any input string
- Used by store.py when indexing resumes/JDs and by matcher.py at query time
"""

import numpy as np


_model = None


def get_model():
    """Lazy-load and cache the sentence-transformer model."""
    global _model
    # TODO: initialize sentence_transformers.SentenceTransformer here
    return _model


def embed(text: str) -> np.ndarray:
    """Return a normalized embedding vector for the given text."""
    # TODO: call get_model().encode(text, normalize_embeddings=True)
    raise NotImplementedError
