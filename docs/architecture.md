# Talent Match — Architecture

## System Overview

```
┌─────────────────────────────────────────────────────┐
│                   Browser (React)                   │
│  UploadPanel  │  JobPanel  │  CandidateCard list    │
└───────────────────────┬─────────────────────────────┘
                        │ HTTP (proxied via Vite dev server)
┌───────────────────────▼─────────────────────────────┐
│              FastAPI  (Python)                       │
│  POST /upload-resume  │  GET /jobs  │  POST /match   │
└────┬──────────────────┴─────────────┴──────┬─────────┘
     │                                        │
     ▼                                        ▼
┌─────────────┐                    ┌──────────────────┐
│ embeddings  │                    │    matcher       │
│ (sentence-  │                    │ (cosine sim,     │
│  transformers│                   │  top-K ranking)  │
└──────┬──────┘                    └────────┬─────────┘
       │                                    │
       ▼                                    ▼
┌──────────────────────────────────────────────────────┐
│               store  (in-memory dict + numpy)        │
│   _resumes: {id → vector}    _jobs: {id → vector}   │
└──────────────────────────────────────────────────────┘
                                    │
                                    ▼
                          ┌──────────────────┐
                          │    agent         │
                          │  (Gemini via     │
                          │   google-genai)  │
                          └──────────────────┘
```

## Data Flow

1. **Startup** — `sample_data.seed()` embeds seed JDs and resumes and loads them into the store.
2. **Upload** — User pastes resume text → `POST /upload-resume` → embedded and stored in `_resumes`.
3. **Match** — User picks a job → `POST /match/{job_id}` → `matcher.rank_candidates()` returns top-K by cosine similarity → `agent.explain_match()` annotates each with LLM reasoning → response returned to UI.

## Design Decisions

| Decision | Rationale |
|---|---|
| In-memory store | Simplest path for a demo; swap for a vector DB (Qdrant, Pinecone) when persistence or scale is needed |
| sentence-transformers | Local inference, no API key needed for embeddings; `all-MiniLM-L6-v2` is fast and accurate enough for JD/resume similarity |
| Cosine similarity via numpy | Vectors are pre-normalized at index time, so cosine = dot product — O(n) per query, fine for hundreds of candidates |
| Gemini for reasoning | Structured JSON prompt → human-readable explanation; decoupled from ranking so it degrades gracefully on API failure |
| Vite proxy `/api → :8000` | Avoids CORS in dev without changing the backend; production would use a reverse proxy (nginx/Cloud Run) |

## Future Extensions

- Persist vectors to Qdrant for multi-session storage
- Add file upload (PDF → text extraction via `pdfminer`)
- Batch async LLM calls to reduce match latency
- Auth layer for multi-tenant use
