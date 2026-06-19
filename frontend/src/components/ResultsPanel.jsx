import React from "react";
import CandidateCard from "./CandidateCard.jsx";
import { shimmerStyle } from "../ui.jsx";

export default function ResultsPanel({ status, results, selectedJob, error }) {
  if (!selectedJob) {
    return (
      <div style={centeredState}>
        <OverlapCirclesIcon />
        <div style={{ textAlign: "center" }}>
          <p style={{ fontWeight: 600, fontSize: "15px", color: "var(--text)", marginBottom: "4px" }}>
            No job selected
          </p>
          <p style={{ fontSize: "13px", color: "var(--muted)" }}>
            Pick a job from the left panel, then click "Find Matches".
          </p>
        </div>
      </div>
    );
  }

  if (status === "loading") {
    return (
      <div>
        <div style={{ height: "18px", width: "200px", ...shimmerStyle, marginBottom: "20px" }} />
        {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  if (status === "error") {
    return (
      <div style={{
        padding: "14px 16px",
        background: "var(--red-light)",
        border: "1px solid #FCA5A5",
        borderRadius: "var(--radius)",
        color: "#7F1D1D",
        fontSize: "13px",
      }}>
        {error}
      </div>
    );
  }

  if (status === "idle" && selectedJob) {
    return (
      <div style={centeredState}>
        <div style={{ textAlign: "center" }}>
          <p style={{ fontWeight: 600, fontSize: "15px", color: "var(--text)", marginBottom: "4px" }}>
            {selectedJob.metadata?.title ?? selectedJob.id}
          </p>
          <p style={{ fontSize: "13px", color: "var(--muted)" }}>
            Click "Find Matches" to rank all candidates against this role.
          </p>
        </div>
      </div>
    );
  }

  if (status === "done" && results.length === 0) {
    return (
      <div style={centeredState}>
        <div style={{ textAlign: "center" }}>
          <p style={{ fontWeight: 600, fontSize: "15px", color: "var(--text)", marginBottom: "4px" }}>No candidates found</p>
          <p style={{ fontSize: "13px", color: "var(--muted)" }}>Add resumes in the left panel and try again.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p style={{ fontSize: "13px", color: "var(--muted)", marginBottom: "20px" }}>
        <strong style={{ color: "var(--text)", fontWeight: 600 }}>
          {results.length} candidate{results.length !== 1 ? "s" : ""}
        </strong>{" "}
        ranked for{" "}
        <strong style={{ color: "var(--text)", fontWeight: 600 }}>
          {selectedJob.metadata?.title ?? selectedJob.id}
        </strong>
      </p>
      {results.map((r) => <CandidateCard key={r.resume_id} result={r} />)}
    </div>
  );
}

const centeredState = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  height: "100%",
  gap: "20px",
};

function OverlapCirclesIcon() {
  return (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
      <circle cx="20" cy="26" r="12" stroke="#D0D0CC" strokeWidth="2"/>
      <circle cx="33" cy="26" r="12" stroke="#D0D0CC" strokeWidth="2"/>
    </svg>
  );
}

function SkeletonCard() {
  return (
    <div style={{
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius)",
      padding: "20px 24px",
      marginBottom: "12px",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "14px" }}>
        <div>
          <div style={{ height: "15px", width: "130px", ...shimmerStyle, marginBottom: "8px" }} />
          <div style={{ height: "11px", width: "75px",  ...shimmerStyle }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px" }}>
          <div style={{ height: "20px", width: "52px", ...shimmerStyle, borderRadius: "999px" }} />
          <div style={{ height: "26px", width: "48px", ...shimmerStyle, borderRadius: "6px" }} />
        </div>
      </div>
      <div style={{ height: "5px", borderRadius: "999px", ...shimmerStyle, marginBottom: "14px" }} />
      <div style={{ display: "flex", gap: "6px" }}>
        {[68, 84, 60].map((w, i) => (
          <div key={i} style={{ height: "22px", width: `${w}px`, borderRadius: "6px", ...shimmerStyle }} />
        ))}
      </div>
    </div>
  );
}
