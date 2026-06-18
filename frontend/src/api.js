/**
 * Fetch wrappers for the Talent Match backend API.
 *
 * Responsibilities:
 * - Centralise the base URL and shared fetch options (headers, error handling)
 * - Export typed async functions for each backend endpoint:
 *     getHealth()          — GET /health
 *     listJobs()           — GET /jobs
 *     uploadResume(text)   — POST /upload-resume
 *     matchCandidates(id)  — POST /match/:job_id
 * - All functions throw on non-2xx responses so callers can catch uniformly
 */

const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${res.statusText}`);
  return res.json();
}

export const getHealth = () => request("/health");

export const listJobs = () => request("/jobs");

export const uploadResume = (text, candidateId) =>
  request("/upload-resume", {
    method: "POST",
    body: JSON.stringify({ text, candidate_id: candidateId }),
  });

export const matchCandidates = (jobId) =>
  request(`/match/${jobId}`, { method: "POST" });
