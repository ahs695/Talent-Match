/**
 * Job selector panel.
 *
 * Responsibilities:
 * - Fetch and display the list of available job IDs (GET /jobs)
 * - Highlight the currently selected job
 * - Call onSelectJob(jobId) when a job is clicked, triggering a match run
 *   in the parent App component
 */

import React, { useEffect, useState } from "react";
import { listJobs } from "../api.js";

export default function JobPanel({ selectedJob, onSelectJob }) {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    listJobs()
      .then((data) => setJobs(data.jobs ?? []))
      .catch(() => setJobs([]));
  }, []);

  return (
    <div style={{ minWidth: "200px", border: "1px solid #ddd", padding: "1rem", borderRadius: "6px" }}>
      <h3 style={{ marginTop: 0 }}>Jobs</h3>
      {jobs.length === 0 ? (
        <p style={{ color: "#aaa" }}>No jobs loaded yet.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {jobs.map((id) => (
            <li
              key={id}
              onClick={() => onSelectJob(id)}
              style={{
                padding: "0.4rem 0.6rem",
                cursor: "pointer",
                background: selectedJob === id ? "#e8f0fe" : "transparent",
                borderRadius: "4px",
              }}
            >
              {id}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
