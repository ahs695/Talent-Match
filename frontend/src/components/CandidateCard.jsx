/**
 * Candidate result card with expandable LLM reasoning.
 *
 * Responsibilities:
 * - Display candidate_id and cosine similarity score (formatted as a percentage)
 * - Show a collapsed "Why this match?" section that expands on click
 * - Render the LLM reasoning text when expanded
 * - Visual score indicator (color-coded bar or badge) to scan rankings quickly
 *
 * Props:
 *   result: { candidate_id: string, score: number, reasoning: string | null }
 */

import React, { useState } from "react";

export default function CandidateCard({ result }) {
  const [expanded, setExpanded] = useState(false);
  const pct = Math.round(result.score * 100);

  return (
    <div style={{ border: "1px solid #ddd", borderRadius: "6px", padding: "0.75rem 1rem", marginBottom: "0.75rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <strong>{result.candidate_id}</strong>
        <span
          style={{
            background: pct >= 70 ? "#d4edda" : pct >= 40 ? "#fff3cd" : "#f8d7da",
            padding: "2px 8px",
            borderRadius: "12px",
            fontSize: "0.85rem",
          }}
        >
          {pct}% match
        </span>
      </div>
      {result.reasoning && (
        <button
          onClick={() => setExpanded((v) => !v)}
          style={{ marginTop: "0.5rem", background: "none", border: "none", color: "#1a73e8", cursor: "pointer", padding: 0, fontSize: "0.85rem" }}
        >
          {expanded ? "Hide reasoning ▲" : "Why this match? ▼"}
        </button>
      )}
      {expanded && result.reasoning && (
        <p style={{ marginTop: "0.5rem", color: "#444", fontSize: "0.9rem" }}>{result.reasoning}</p>
      )}
    </div>
  );
}
