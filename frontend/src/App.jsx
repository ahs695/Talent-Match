/**
 * Root application component for Talent Match.
 *
 * Responsibilities:
 * - Fetch the list of available jobs from the backend on mount (GET /jobs)
 * - Render the three-panel layout: UploadPanel (left), JobPanel (center),
 *   CandidateCard list (right)
 * - Own the selectedJob and matchResults state; pass down as props
 * - Trigger a POST /match/:job_id whenever the user selects a job
 */

import React, { useEffect, useState } from "react";
import { getHealth } from "./api.js";
import JobPanel from "./components/JobPanel.jsx";
import UploadPanel from "./components/UploadPanel.jsx";
import CandidateCard from "./components/CandidateCard.jsx";

export default function App() {
  const [apiStatus, setApiStatus] = useState("checking…");
  const [selectedJob, setSelectedJob] = useState(null);
  const [matchResults, setMatchResults] = useState([]);

  useEffect(() => {
    getHealth()
      .then((data) => setApiStatus(data.message))
      .catch(() => setApiStatus("backend unreachable"));
  }, []);

  return (
    <div style={{ fontFamily: "sans-serif", padding: "2rem" }}>
      <h1>Talent Match</h1>
      <p style={{ color: "#555" }}>
        API: <strong>{apiStatus}</strong>
      </p>
      <div style={{ display: "flex", gap: "1.5rem", marginTop: "1.5rem" }}>
        <UploadPanel />
        <JobPanel selectedJob={selectedJob} onSelectJob={setSelectedJob} />
        <div style={{ flex: 1 }}>
          {matchResults.length === 0 ? (
            <p style={{ color: "#888" }}>Select a job to see ranked candidates.</p>
          ) : (
            matchResults.map((r) => (
              <CandidateCard key={r.candidate_id} result={r} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
