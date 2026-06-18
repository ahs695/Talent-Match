# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Dev Commands

### Backend
```bash
# Install deps (no venv available — python3-venv not installed on this machine)
pip3 install --user --break-system-packages -r backend/requirements.txt

# Run dev server (from repo root)
cd backend && uvicorn main:app --reload
# API available at http://localhost:8000
# Swagger UI at http://localhost:8000/docs
```

### Frontend
```bash
cd frontend && npm install
npm run dev      # http://localhost:5173
npm run build    # production build → frontend/dist/
```

Both servers must run simultaneously during development. The Vite dev server proxies `/api/*` → `http://localhost:8000/*`, stripping the `/api` prefix, so frontend fetch calls use `/api/health` etc.

## Python Environment Note

- Use `python3`, not `python` (`python` alias does not exist)
- `python3-venv` is not installed; use `pip3 install --user --break-system-packages`
- Intended sentence-transformer model: `all-MiniLM-L6-v2`

## Architecture

The backend is a pipeline of five modules called in sequence per request:

```
main.py  →  embeddings.py  →  store.py  →  matcher.py  →  agent.py
  (routes)   (encode text)   (dict+numpy)  (cosine sim)   (Gemini LLM)
```

**Request lifecycle for `POST /match/{job_id}`:**
1. `main.py` receives the request
2. `matcher.py` calls `store.get_resume_vectors()` and `store.get_job_vector(job_id)`, computes dot products (vectors are pre-normalized, so dot product = cosine similarity), returns top-K `(candidate_id, score)` pairs
3. `agent.py` calls Gemini (`google-genai` SDK) with resume text + JD text + score; expects a JSON response with a `reasoning` field; returns `None` on failure (match still returns without reasoning)
4. `main.py` assembles a `MatchResponse` (defined in `models.py`) and returns it

**Startup seeding:** `sample_data.seed()` is called in the FastAPI `startup` event — it embeds all entries in `SAMPLE_JOBS` and `SAMPLE_RESUMES` via `embeddings.embed()` and loads them into the store. This is the only way data enters the store in the demo.

**Store is module-level state** (`store.py` uses plain dicts `_resumes`, `_jobs`). There is no database; all data is lost on server restart.

**CORS** is explicitly allowed only for `http://localhost:5173`. Any new origins need adding in `main.py`.

## Module Responsibilities (quick ref)

| File | Role |
|---|---|
| `main.py` | Routes, CORS, startup hook — no business logic |
| `embeddings.py` | Model loading (lazy, cached in `_model`) + `embed()` |
| `store.py` | In-memory dicts for vectors and raw texts |
| `matcher.py` | Pure numpy cosine scoring, no I/O |
| `agent.py` | Async Gemini call, degrades to `None` on error |
| `models.py` | Pydantic schemas shared between routes and responses |
| `sample_data.py` | Seed constants + `seed()` startup helper |

## API Endpoints

| Method | Path | Status |
|---|---|---|
| GET | `/health` | Working |
| GET | `/jobs` | Stub (returns `[]`) |
| POST | `/upload-resume` | Stub |
| POST | `/match/{job_id}` | Stub |

## Frontend State Flow

`App.jsx` owns `selectedJob` and `matchResults`. Selecting a job in `JobPanel` triggers `matchCandidates(jobId)` in `api.js`, results flow down to `CandidateCard` list. `UploadPanel` calls `uploadResume()` independently and optionally fires an `onUploaded` callback to refresh state.
