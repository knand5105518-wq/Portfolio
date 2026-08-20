const BASE = import.meta.env.VITE_API_URL ?? "";
const TOKEN_KEY = "admin_token";

export const tokenStore = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (token) => {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      /* storage blocked */
    }
  },
  clear: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* storage blocked */
    }
  },
};

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// Set by AuthContext so an expired token logs the admin out from anywhere.
let onUnauthorized = null;
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

async function request(path, { method = "GET", body, form, signal } = {}) {
  const headers = {};
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  // FormData sets its own multipart boundary — never set Content-Type for it.
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let response;
  try {
    response = await fetch(`${BASE}/api${path}`, {
      method,
      headers,
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError("Cannot reach the server. Is the backend running?", 0);
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && onUnauthorized) onUnauthorized(payload.message);
    throw new ApiError(payload.message || `Request failed (${response.status})`, response.status, payload.details);
  }

  return payload;
}

const withId = (base) => ({
  list: (query = "") => request(`${base}${query}`),
  get: (id) => request(`${base}/${id}`),
  create: (body) => request(base, { method: "POST", body }),
  update: (id, body) => request(`${base}/${id}`, { method: "PUT", body }),
  remove: (id) => request(`${base}/${id}`, { method: "DELETE" }),
});

export const api = {
  request,

  auth: {
    login: (body) => request("/auth/login", { method: "POST", body }),
    me: () => request("/auth/me"),
    updateAccount: (body) => request("/auth/account", { method: "PATCH", body }),
    changePassword: (body) => request("/auth/password", { method: "PATCH", body }),
  },

  dashboard: {
    stats: () => request("/dashboard/stats"),
  },

  profile: {
    get: () => request("/profile"),
    update: (body) => request("/profile", { method: "PUT", body }),
    uploadPhoto: (file) => {
      const form = new FormData();
      form.append("photo", file);
      return request("/profile/photo", { method: "POST", form });
    },
    deletePhoto: () => request("/profile/photo", { method: "DELETE" }),
  },

  experience: withId("/experience"),
  skills: withId("/skills"),

  projects: {
    ...withId("/projects"),
    uploadImage: (id, file) => {
      const form = new FormData();
      form.append("image", file);
      return request(`/projects/${id}/image`, { method: "POST", form });
    },
  },

  messages: {
    list: (query = "") => request(`/messages${query}`),
    setRead: (id, isRead) => request(`/messages/${id}/read`, { method: "PATCH", body: { isRead } }),
    markAllRead: () => request("/messages/read-all", { method: "PATCH" }),
    remove: (id) => request(`/messages/${id}`, { method: "DELETE" }),
  },

  resume: {
    get: () => request("/resume"),
    upload: (file) => {
      const form = new FormData();
      form.append("resume", file);
      return request("/resume", { method: "POST", form });
    },
    remove: () => request("/resume", { method: "DELETE" }),
    downloadUrl: `${BASE}/api/resume/download`,
  },
};

/** Absolute URL for a stored upload path such as "/uploads/images/x.png". */
export const fileUrl = (path) => (path ? `${BASE}${path}` : "");
