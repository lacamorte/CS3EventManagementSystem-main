/**
 * api.js — Centralised API client.
 * Set VITE_API_URL in your .env file, e.g.  VITE_API_URL=http://localhost:8000/api
 * Every function returns a Promise that resolves to the parsed JSON body.
 * On 401 the stored token is cleared and the page reloads to force login.
 */

const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

/* ── Token helpers ──────────────────────────────────────────── */
export const token = {
  get:    () => localStorage.getItem("access_token"),
  set:    (t) => localStorage.setItem("access_token", t),
  clear:  () => { localStorage.removeItem("access_token"); localStorage.removeItem("refresh_token"); },
  setRefresh: (t) => localStorage.setItem("refresh_token", t),
  getRefresh: () => localStorage.getItem("refresh_token"),
};

/* ── Core fetch wrapper ─────────────────────────────────────── */
async function request(method, path, body, isFormData = false) {
  const headers = {};
  const tk = token.get();
  if (tk) headers["Authorization"] = `Bearer ${tk}`;
  if (!isFormData) headers["Content-Type"] = "application/json";

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body
      ? isFormData
        ? body
        : JSON.stringify(body)
      : undefined,
  });

  if (res.status === 401) {
    token.clear();
    window.location.reload();
    return;
  }

  if (res.status === 204) return null; // no content

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = data?.detail || data?.message || `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

/* ── Auth endpoints ─────────────────────────────────────────── */
export const auth = {
  /**
   * POST /auth/login/
   * Body: { email, password }
   * Returns: { access_token, refresh_token, user: { id, name, email, role } }
   */
  login: (email, password) =>
    request("POST", "/auth/login/", { email, password }),

  /**
   * POST /auth/register/
   * Body: { name, email, password }
   * Returns: { message }
   */
  register: (name, email, password) =>
    request("POST", "/auth/register/", { name, email, password }),

  /**
   * POST /auth/logout/
   * Body: { refresh_token }
   */
  logout: () =>
    request("POST", "/auth/logout/", { refresh_token: token.getRefresh() }),

  /**
   * GET /auth/profile/
   * Returns: { id, name, email, role, bio, permissions, first_login, last_login }
   */
  getProfile: () => request("GET", "/auth/profile/"),

  /**
   * PUT /auth/profile/
   * Body: { name, bio }
   */
  updateProfile: (data) => request("PUT", "/auth/profile/", data),
};

/* ── Dashboard endpoints ────────────────────────────────────── */
export const dashboard = {
  /**
   * GET /dashboard/
   * Returns: { upcoming_count, ongoing_count, completed_count, ongoing_events: Event[] }
   */
  getStats: () => request("GET", "/dashboard/"),
};

/* ── Events endpoints ───────────────────────────────────────── */
export const events = {
  /**
   * GET /events/?status=&search=
   * Returns: Event[]
   * Event: { id, title, status, date, time, venue, description, image, program_head,
   *           program_design_url, published_materials_url, event_poster_url, line_budget_url,
   *           created_at, updated_at }
   */
  getAll: (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v))
    ).toString();
    return request("GET", `/events/${qs ? `?${qs}` : ""}`);
  },

  /**
   * GET /events/:id/
   * Returns: Event (full detail)
   */
  getById: (id) => request("GET", `/events/${id}/`),

  /**
   * POST /events/
   * Body: FormData { title, status, date, time, venue, description, program_head,
   *                  image?, program_design?, published_materials?, event_poster?, line_budget? }
   * Returns: Event
   */
  create: (formData) => request("POST", "/events/", formData, true),

  /**
   * PUT /events/:id/
   * Body: FormData (same as create, partial allowed)
   * Returns: Event
   */
  update: (id, formData) => request("PUT", `/events/${id}/`, formData, true),

  /**
   * DELETE /events/:id/
   * Returns: null (204)
   */
  delete: (id) => request("DELETE", `/events/${id}/`),
};

/* ── Calendar endpoints ─────────────────────────────────────── */
export const calendar = {
  /**
   * GET /calendar/?year=2026&month=3
   * Returns: CalendarEvent[] where CalendarEvent = { id, title, date, status, time }
   */
  getEvents: (year, month) =>
    request("GET", `/calendar/?year=${year}&month=${month}`),

  /**
   * GET /calendar/year/?year=2026
   * Returns: { [month]: CalendarEvent[] }   (1-indexed months)
   */
  getYear: (year) => request("GET", `/calendar/year/?year=${year}`),
};
