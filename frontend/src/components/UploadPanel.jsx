/**
 * Resume upload panel.
 *
 * Responsibilities:
 * - Provide a textarea for pasting raw resume text (and an optional candidate ID field)
 * - On submit, call POST /upload-resume via api.js and show success/error feedback
 * - After a successful upload, notify the parent (via an optional onUploaded callback)
 *   so the candidate list can be refreshed before the next match run
 */

import React, { useState } from "react";
import { uploadResume } from "../api.js";

export default function UploadPanel({ onUploaded }) {
  const [text, setText] = useState("");
  const [candidateId, setCandidateId] = useState("");
  const [status, setStatus] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("uploading…");
    try {
      await uploadResume(text, candidateId || undefined);
      setStatus("uploaded");
      setText("");
      setCandidateId("");
      onUploaded?.();
    } catch (err) {
      setStatus(`error: ${err.message}`);
    }
  }

  return (
    <div style={{ minWidth: "220px", border: "1px solid #ddd", padding: "1rem", borderRadius: "6px" }}>
      <h3 style={{ marginTop: 0 }}>Upload Resume</h3>
      <form onSubmit={handleSubmit}>
        <input
          placeholder="Candidate ID (optional)"
          value={candidateId}
          onChange={(e) => setCandidateId(e.target.value)}
          style={{ width: "100%", marginBottom: "0.5rem", padding: "0.3rem" }}
        />
        <textarea
          placeholder="Paste resume text here…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          style={{ width: "100%", padding: "0.3rem" }}
          required
        />
        <button type="submit" style={{ marginTop: "0.5rem", width: "100%" }}>
          Upload
        </button>
      </form>
      {status && <p style={{ marginTop: "0.5rem", fontSize: "0.85rem", color: "#555" }}>{status}</p>}
    </div>
  );
}
