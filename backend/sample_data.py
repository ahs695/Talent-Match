"""
Seed data for local development and demo.

Call seed() once (via POST /seed or at startup) to embed all entries and load
them into the in-memory store. This keeps the demo runnable with one click and
no external uploads.
"""

from typing import Any

SAMPLE_JOBS: list[dict[str, Any]] = [
    {
        "id": "jd_ml_engineer",
        "text": (
            "Senior Machine Learning Engineer — Design, train, and deploy production ML "
            "pipelines at scale. You will own the full model lifecycle: data preprocessing, "
            "feature engineering, training (PyTorch or TensorFlow), evaluation, and serving "
            "via REST or gRPC endpoints. Experience with MLOps tooling (MLflow, Kubeflow, or "
            "SageMaker) required. Strong Python and SQL skills, familiarity with distributed "
            "training across GPUs, and solid math foundations (linear algebra, probability, "
            "optimization). Nice to have: experience with recommendation systems or NLP."
        ),
        "metadata": {
            "title": "Senior ML Engineer",
            "department": "AI Platform",
            "location": "Remote (US)",
        },
    },
    {
        "id": "jd_frontend_dev",
        "text": (
            "Frontend Engineer — Build fast, accessible, and beautiful SaaS product interfaces "
            "using React and TypeScript. You will collaborate with design and backend teams to "
            "ship features end-to-end. Required: 3+ years React, TypeScript, REST/GraphQL API "
            "integration, state management (Redux or Zustand), and performance profiling. "
            "Familiarity with component libraries and design systems (Storybook, Radix UI, or "
            "similar). Testing with Vitest or Jest. Bonus: experience with Next.js, "
            "WebSockets, or data visualization (D3, Recharts)."
        ),
        "metadata": {
            "title": "Frontend Engineer",
            "department": "Product Engineering",
            "location": "Hybrid — New York, NY",
        },
    },
    {
        "id": "jd_distributed_systems",
        "text": (
            "Staff Backend Engineer, Distributed Systems — Own the design and operation of "
            "high-throughput, low-latency backend services processing 500K+ events per second. "
            "Deep expertise required in distributed systems fundamentals: consensus protocols "
            "(Raft/Paxos), consistent hashing, event-driven architectures, and exactly-once "
            "delivery semantics. Tech stack: Go or Rust for core services, Apache Kafka for "
            "streaming, Kubernetes for orchestration, PostgreSQL and Redis for storage. "
            "Experience debugging production incidents involving network partitions, clock skew, "
            "or backpressure is a strong plus. You will mentor junior engineers and drive "
            "technical design reviews."
        ),
        "metadata": {
            "title": "Staff Backend Engineer",
            "department": "Infrastructure",
            "location": "Remote (Global)",
        },
    },
]

SAMPLE_RESUMES: list[dict[str, Any]] = [
    {
        "id": "alice",
        "text": (
            "Alice Chen — Senior ML Engineer, 6 years experience. Currently at a fintech "
            "startup where she owns the real-time fraud-detection pipeline (PyTorch, MLflow, "
            "Kubernetes). Previously built recommendation systems at an e-commerce platform "
            "serving 15M+ users. Expert in scikit-learn, Spark MLlib, and distributed GPU "
            "training. MS Computer Science (Machine Learning), Stanford. Published two papers "
            "on efficient transformers."
        ),
        "metadata": {
            "name": "Alice Chen",
            "years_experience": 6,
            "top_skills": ["PyTorch", "MLflow", "Kubernetes", "Spark", "NLP"],
        },
    },
    {
        "id": "bob",
        "text": (
            "Bob Patel — Frontend Engineer, 5 years building SaaS dashboards. Led the "
            "TypeScript migration and design-system buildout at a B2B analytics startup. "
            "Deep expertise in React, Next.js, Tailwind, and Zustand. Migrated a legacy "
            "Redux codebase to Zustand, cutting bundle size by 30%. Contributes to "
            "open-source Radix UI component wrappers. Comfortable with GraphQL, Vitest, "
            "and Lighthouse performance audits."
        ),
        "metadata": {
            "name": "Bob Patel",
            "years_experience": 5,
            "top_skills": ["React", "TypeScript", "Next.js", "Zustand", "GraphQL"],
        },
    },
    {
        "id": "carol",
        "text": (
            "Carol Smith — Data Analyst, 4 years at a retail analytics firm. Expert SQL "
            "user (Postgres, BigQuery); builds self-serve dashboards in Tableau and Looker. "
            "Python for data wrangling (pandas, matplotlib, seaborn). Ran 60+ A/B tests "
            "using a custom stats framework; improved checkout conversion 22%. Some exposure "
            "to scikit-learn for churn modelling. No production ML deployment experience."
        ),
        "metadata": {
            "name": "Carol Smith",
            "years_experience": 4,
            "top_skills": ["SQL", "Tableau", "Python", "A/B Testing", "BigQuery"],
        },
    },
    {
        "id": "dave",
        "text": (
            "Dave Kim — Recent CS graduate (BS, UC San Diego). Coursework in algorithms, "
            "operating systems, and an introductory ML course. Personal projects: sentiment "
            "classifier fine-tuned on HuggingFace Transformers, a portfolio site in React "
            "with a Node/Express backend. Interned at a small agency building WordPress "
            "sites. Eager to learn; no professional software engineering experience yet."
        ),
        "metadata": {
            "name": "Dave Kim",
            "years_experience": 0,
            "top_skills": ["Python", "React", "HuggingFace", "Node.js"],
        },
    },
    {
        "id": "eve",
        "text": (
            "Eve Okonkwo — Staff Backend Engineer, 9 years specialising in distributed "
            "systems and streaming infrastructure. At her current role she designed a "
            "multi-region Kafka topology handling 800K events/second with exactly-once "
            "semantics. Previous work includes a Raft-based distributed KV store written "
            "in Go and a Kubernetes operator for auto-scaling stateful services. Proficient "
            "in Go, Rust, PostgreSQL, and Redis. Regularly speaks at KubeCon and "
            "Strange Loop. Passionate about mentoring and design-review culture."
        ),
        "metadata": {
            "name": "Eve Okonkwo",
            "years_experience": 9,
            "top_skills": ["Go", "Rust", "Kafka", "Kubernetes", "Distributed Systems"],
        },
    },
    {
        "id": "frank",
        "text": (
            "Frank Torres — Full-Stack Engineer, 3 years at a Series B startup. Comfortable "
            "across the stack: React/TypeScript on the frontend, Python/FastAPI on the "
            "backend, Postgres for storage. Built several internal dashboards and REST APIs. "
            "Has scripted basic ML inference pipelines using scikit-learn but has not owned "
            "model training at scale. Familiar with Docker; limited Kubernetes experience. "
            "Strong communicator; enjoys cross-functional work with product and design."
        ),
        "metadata": {
            "name": "Frank Torres",
            "years_experience": 3,
            "top_skills": ["React", "Python", "FastAPI", "PostgreSQL", "Docker"],
        },
    },
]


def seed() -> dict[str, int]:
    """Embed all sample entries and load them into the in-memory store."""
    from store import vector_store

    for job in SAMPLE_JOBS:
        vector_store.add("jobs", job["id"], job["text"], job["metadata"])
    for resume in SAMPLE_RESUMES:
        vector_store.add("resumes", resume["id"], resume["text"], resume["metadata"])

    return {
        "jobs_seeded": len(SAMPLE_JOBS),
        "resumes_seeded": len(SAMPLE_RESUMES),
    }
