// In development this stays empty and Vite proxies /api and /uploads to the
// backend, so the site is same-origin and no URL is hardcoded. For a production
// build served from a different host, set VITE_API_URL to the API origin.
const BASE = import.meta.env.VITE_API_URL ?? "";

async function fetchJson(path, { signal } = {}) {
  let response;
  try {
    response = await fetch(`${BASE}/api${path}`, { signal });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Could not reach the server. Is the backend running on port 5000?");
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || `Request to ${path} failed (${response.status})`);
  }
  return payload;
}

/** Absolute URL for an uploaded file path such as "/uploads/images/x.png". */
export const fileUrl = (path) => (path ? `${BASE}${path}` : "");

/** Forces a download with the original filename, handled by the API. */
export const resumeDownloadUrl = `${BASE}/api/resume/download`;

export const api = {
  profile: (options) => fetchJson("/profile", options),
  experience: (options) => fetchJson("/experience", options),
  projects: (options) => fetchJson("/projects", options),
  skills: (options) => fetchJson("/skills", options),
  resume: (options) => fetchJson("/resume", options),
};
