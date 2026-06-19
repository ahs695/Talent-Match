"""
In-memory vector store for Talent Match.

Demo-scale design: entries are held in plain Python dicts; vectors are numpy
arrays stored per entry. This is intentional — for a handful of resumes and
job descriptions the overhead of a real vector DB is unnecessary.

Swapping this out for production:
  - FAISS: replace `_data` with a faiss.IndexFlatIP index; `add` calls index.add()
  - pgvector: replace with asyncpg queries against a `vectors` table
  - Pinecone/Weaviate: replace with their respective Python client calls

The public API (add / get_all / get) stays the same regardless of backend.
"""

from __future__ import annotations

import numpy as np
from typing import Any

from embeddings import embed_text

_VALID_COLLECTIONS = {"jobs", "resumes"}


class VectorStore:
    def __init__(self) -> None:
        # {collection: {id: {"id", "text", "metadata", "vector"}}}
        self._data: dict[str, dict[str, dict[str, Any]]] = {
            c: {} for c in _VALID_COLLECTIONS
        }

    def add(self, collection: str, id: str, text: str, metadata: dict[str, Any]) -> None:
        """Embed `text` and store the entry in `collection`."""
        self._data[collection][id] = {
            "id": id,
            "text": text,
            "metadata": metadata,
            "vector": embed_text(text),
        }

    def get_all(self, collection: str) -> list[dict[str, Any]]:
        """Return all entries in `collection`.

        Callers that need a matrix for batch cosine similarity can do:
            entries = store.get_all("resumes")
            matrix = np.stack([e["vector"] for e in entries])   # shape [n, 384]
            ids    = [e["id"] for e in entries]
            scores = matrix @ job_vector                         # dot = cosine (normalized)
        """
        return list(self._data[collection].values())

    def get(self, collection: str, id: str) -> dict[str, Any] | None:
        """Return a single entry by id, or None if not found."""
        return self._data[collection].get(id)

    def count(self, collection: str) -> int:
        return len(self._data[collection])

    def delete(self, collection: str, id: str) -> bool:
        """Remove an entry by id. Returns True if it existed, False otherwise."""
        return self._data[collection].pop(id, None) is not None

    def clear(self, collection: str | None = None) -> None:
        """Clear one collection or all collections (used in tests)."""
        targets = [collection] if collection else list(self._data)
        for c in targets:
            self._data[c] = {}


# Module-level singleton — import and use directly:
#   from store import vector_store
#   vector_store.add("jobs", job_id, text, {})
vector_store = VectorStore()
