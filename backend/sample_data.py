"""
Seed data for local development and demo.

Responsibilities:
- Define a small set of realistic job descriptions (SAMPLE_JOBS dict)
  and candidate resumes (SAMPLE_RESUMES dict), keyed by string IDs
- Expose a seed() function that embeds all entries and loads them into
  store.py — called once at FastAPI startup
- Keeps the app runnable without any external uploads or databases
"""

SAMPLE_JOBS: dict[str, str] = {
    "jd_ml_engineer": (
        "Machine Learning Engineer — Design and deploy scalable ML pipelines. "
        "3+ years Python, experience with PyTorch or TensorFlow, familiarity "
        "with MLOps tooling (MLflow, Kubeflow). Strong math foundations required."
    ),
    "jd_frontend_dev": (
        "Frontend Developer — Build responsive React applications with TypeScript. "
        "Experience with REST/GraphQL APIs, state management (Redux/Zustand), "
        "and performance optimization. Design-system sensibility a plus."
    ),
    "jd_data_analyst": (
        "Data Analyst — Turn raw data into actionable insights using SQL, Python, "
        "and Tableau. Work cross-functionally with product and engineering. "
        "Experience with A/B testing and statistical analysis preferred."
    ),
}

SAMPLE_RESUMES: dict[str, str] = {
    "alice": (
        "Alice Chen — 5 years ML engineering at fintech startups. "
        "Expert in PyTorch, scikit-learn, and Spark. Built recommendation "
        "systems serving 10M+ users. MS Computer Science, Stanford."
    ),
    "bob": (
        "Bob Patel — React developer with 4 years building SaaS dashboards. "
        "TypeScript, Next.js, Tailwind. Led migration from Redux to Zustand. "
        "Contributed to open-source design systems."
    ),
    "carol": (
        "Carol Smith — Data analyst with 3 years at a retail analytics firm. "
        "SQL (Postgres, BigQuery), Python (pandas, matplotlib), Tableau. "
        "Ran 50+ A/B tests; improved conversion rate 18%."
    ),
    "dave": (
        "Dave Kim — Recent CS grad. Coursework in ML and data structures. "
        "Personal projects: sentiment classifier with HuggingFace, "
        "portfolio site in React. Seeking first role in ML or frontend."
    ),
}


def seed() -> None:
    """Embed all sample data and load it into the in-memory store."""
    # TODO: iterate SAMPLE_JOBS and SAMPLE_RESUMES, call embeddings.embed(),
    # and pass results to store.add_job() / store.add_resume()
    pass
