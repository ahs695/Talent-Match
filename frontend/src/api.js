const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail ?? `API error ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const getHealth      = () => request("/health");
export const seedDemo       = () => request("/seed", { method: "POST" });
export const listJobs       = () => request("/jobs");
export const listResumes    = () => request("/resumes");

export const addJob = (title, text, metadata = {}) =>
  request("/jobs/add", {
    method: "POST",
    body: JSON.stringify({ title, text, metadata }),
  });

export const addResume = (name, text, metadata = {}) =>
  request("/resumes/add", {
    method: "POST",
    body: JSON.stringify({ name, text, metadata }),
  });

export const uploadResume = (file, name, yearsExperience) => {
  const form = new FormData();
  form.append("file", file);
  if (name) form.append("name", name);
  if (yearsExperience != null && yearsExperience !== "") form.append("years_experience", String(yearsExperience));
  return fetch(`${BASE}/resumes/upload`, { method: "POST", body: form })
    .then(async (res) => {
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.detail ?? `Upload error ${res.status}`);
      }
      return res.json();
    });
};

export const deleteJob    = (id) => request(`/jobs/${id}`,    { method: "DELETE" });
export const deleteResume = (id) => request(`/resumes/${id}`, { method: "DELETE" });

export const matchCandidates = (jobId, topK = 6) =>
  request("/match", {
    method: "POST",
    body: JSON.stringify({ job_id: jobId, top_k: topK }),
  });
