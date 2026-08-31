import { apiRequest } from "./client";

/** GET /startup/startups/ — public listing, supports search/filter */
export function listStartups(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/startup/startups/${qs ? `?${qs}` : ""}`, { auth: false });
}

/** The backend doesn't expose a `founder` filter yet, so we fetch and filter client-side. */
export async function listMyStartups(userId) {
  const data = await apiRequest("/startup/startups/");
  const results = data?.results ?? data ?? [];
  return results.filter((s) => s.founder === userId || s.founder?.id === userId);
}

export function getStartup(id) {
  return apiRequest(`/startup/startups/${id}/`, { auth: false });
}

/** POST /startup/startups/ — backend sets `founder` to the authenticated caller */
export function createStartup(payload) {
  return apiRequest("/startup/startups/", { method: "POST", body: payload });
}

export function updateStartup(id, payload) {
  return apiRequest(`/startup/startups/${id}/`, { method: "PATCH", body: payload });
}

export function deleteStartup(id) {
  return apiRequest(`/startup/startups/${id}/`, { method: "DELETE" });
}

export function createBusinessPlan(payload) {
  return apiRequest("/startup/business-plans/", { method: "POST", body: payload });
}

export function updateBusinessPlan(id, payload) {
  return apiRequest(`/startup/business-plans/${id}/`, { method: "PATCH", body: payload });
}

export function createTeamMember(payload) {
  return apiRequest("/startup/team-members/", { method: "POST", body: payload });
}
