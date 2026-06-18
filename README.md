# Talent Match

Semantic resume-to-job matching powered by sentence embeddings and LLM reasoning.

## Stack

| Layer | Tech |
|---|---|
| Backend | Python · FastAPI · sentence-transformers · Google Gemini |
| Frontend | React · Vite |
| Similarity | Cosine similarity over numpy vectors (in-memory) |

## Quick Start

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
# → http://localhost:8000/health
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

## Project Structure

```
backend/
  main.py          FastAPI app + routes
  embeddings.py    Sentence-transformer model + embed()
  matcher.py       Cosine similarity, top-K ranking
  agent.py         Gemini LLM call + JSON reasoning
  models.py        Pydantic schemas
  store.py         In-memory vector store
  sample_data.py   Seed JDs + resumes for demo

frontend/src/
  App.jsx                  Root view, layout, state
  api.js                   Fetch wrappers
  components/
    JobPanel.jsx           Job selector
    CandidateCard.jsx      Score + expandable reasoning
    UploadPanel.jsx        Resume paste + upload
```

See [docs/architecture.md](docs/architecture.md) for the system diagram and design decisions.
