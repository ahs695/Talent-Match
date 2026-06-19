import React, { useEffect, useState, useCallback } from "react";
import { getHealth, seedDemo, listJobs, listResumes, matchCandidates } from "./api.js";
import { Spinner } from "./ui.jsx";
import JobsPanel    from "./components/JobsPanel.jsx";
import ResumesPanel from "./components/ResumesPanel.jsx";
import ResultsPanel from "./components/ResultsPanel.jsx";

export default function App() {
  const [jobs,          setJobs]          = useState([]);
  const [resumes,       setResumes]       = useState([]);
  const [health,        setHealth]        = useState(null);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [results,       setResults]       = useState([]);
  const [matchStatus,   setMatchStatus]   = useState("idle"); // idle | loading | done | error
  const [matchError,    setMatchError]    = useState("");
  const [seeding,       setSeeding]       = useState(false);

  const fetchAll = useCallback(async () => {
    const [jobsData, resumesData, healthData] = await Promise.all([
      listJobs().catch(() => ({ jobs: [] })),
      listResumes().catch(() => ({ resumes: [] })),
      getHealth().catch(() => null),
    ]);
    setJobs(jobsData.jobs ?? []);
    setResumes(resumesData.resumes ?? []);
    setHealth(healthData);
  }, []);

  useEffect(() => {
    fetchAll();
    const onVisible = () => { if (document.visibilityState === "visible") fetchAll(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [fetchAll]);

  const handleSeed = async () => {
    setSeeding(true);
    try { await seedDemo(); await fetchAll(); }
    finally { setSeeding(false); }
  };

  const handleSelectJob = (id) => {
    setSelectedJobId(id === selectedJobId ? null : id);
    setResults([]);
    setMatchStatus("idle");
  };

  const handleMatch = async () => {
    if (!selectedJobId) return;
    setMatchStatus("loading");
    setResults([]);
    setMatchError("");
    try {
      const data = await matchCandidates(selectedJobId);
      const sorted = [...(data.results ?? [])].sort((a, b) =>
        (b.fit_score ?? b.score * 100) - (a.fit_score ?? a.score * 100)
      );
      setResults(sorted);
      setMatchStatus("done");
    } catch (e) {
      setMatchError(e.message);
      setMatchStatus("error");
    }
  };

  const selectedJob = jobs.find((j) => j.id === selectedJobId) ?? null;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden" }}>

      {/* ── Header ── */}
      <header style={{
        height: "48px",
        flexShrink: 0,
        borderBottom: "1px solid var(--border)",
        background: "var(--surface)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 20px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <LogoMark />
          <span style={{ fontWeight: 700, fontSize: "15px", letterSpacing: "-.02em" }}>
            TalentMatch
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          {health && (
            <span style={{ fontSize: "12px", color: "var(--muted)" }}>
              {health.jobs} job{health.jobs !== 1 ? "s" : ""} · {health.resumes} resume{health.resumes !== 1 ? "s" : ""}
            </span>
          )}
          <button
            onClick={handleSeed}
            disabled={seeding}
            style={{
              display: "flex", alignItems: "center", gap: "6px",
              padding: "5px 12px",
              borderRadius: "6px",
              border: "1px solid var(--border)",
              background: "var(--surface)",
              color: "var(--text)",
              fontWeight: 500,
              fontSize: "13px",
              opacity: seeding ? 0.6 : 1,
            }}
          >
            {seeding && <Spinner size={13} />}
            {seeding ? "Seeding…" : "Seed demo"}
          </button>
        </div>
      </header>

      {/* ── Body ── */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

        {/* Left panel */}
        <div style={{
          width: "320px",
          flexShrink: 0,
          borderRight: "1px solid var(--border)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          background: "var(--surface)",
        }}>
          <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "24px" }}>
            <JobsPanel
              jobs={jobs}
              selectedJobId={selectedJobId}
              onSelect={handleSelectJob}
              onJobAdded={fetchAll}
              onJobDeleted={(id) => {
                setJobs((prev) => prev.filter((j) => j.id !== id));
                setHealth((h) => h ? { ...h, jobs: h.jobs - 1 } : h);
                if (selectedJobId === id) {
                  setSelectedJobId(null);
                  setResults([]);
                  setMatchStatus("idle");
                }
              }}
            />
            <ResumesPanel
              resumes={resumes}
              onResumeAdded={fetchAll}
              onResumeDeleted={(id) => {
                setResumes((prev) => prev.filter((r) => r.id !== id));
                setHealth((h) => h ? { ...h, resumes: h.resumes - 1 } : h);
              }}
            />
          </div>

          {/* Find Matches CTA */}
          <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)", flexShrink: 0, background: "var(--surface)" }}>
            <button
              onClick={handleMatch}
              disabled={!selectedJobId || matchStatus === "loading"}
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "8px",
                border: "none",
                background: (!selectedJobId || matchStatus === "loading") ? "#93B4F7" : "var(--accent)",
                color: "#fff",
                fontWeight: 600,
                fontSize: "14px",
                cursor: (!selectedJobId || matchStatus === "loading") ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "7px",
                transition: "background .15s",
              }}
            >
              {matchStatus === "loading" ? (
                <><Spinner size={14} color="#fff" /> Ranking candidates…</>
              ) : (
                "Find Matches"
              )}
            </button>
          </div>
        </div>

        {/* Right panel */}
        <div style={{ flex: 1, overflowY: "auto", padding: "28px 32px", background: "var(--bg)" }}>
          <ResultsPanel
            status={matchStatus}
            results={results}
            selectedJob={selectedJob}
            error={matchError}
          />
        </div>
      </div>
    </div>
  );
}

function LogoMark() {
  return (
    <div style={{
      width: "26px", height: "26px", borderRadius: "6px",
      background: "var(--accent)",
      display: "flex", alignItems: "center", justifyContent: "center",
      flexShrink: 0,
    }}>
      <svg width="14" height="10" viewBox="0 0 14 10" fill="none">
        <circle cx="5" cy="5" r="4" fill="white" fillOpacity=".9"/>
        <circle cx="9.5" cy="5" r="4" fill="white" fillOpacity=".45"/>
      </svg>
    </div>
  );
}
