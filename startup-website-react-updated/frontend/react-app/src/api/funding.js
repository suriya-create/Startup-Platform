import { apiRequest } from "./client";

function toQueryString(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") qs.set(key, value);
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
}

/** GET /funding/programs/ — public listing, supports search/filter/pagination */
export function listPrograms(params = {}) {
  return apiRequest(`/funding/programs/${toQueryString(params)}`, { auth: false });
}

/** GET /funding/programs/:id/ */
export function getProgram(id) {
  return apiRequest(`/funding/programs/${id}/`, { auth: false });
}

/** GET /funding/applications/ — backend scopes this to the current user's own applications */
export function listMyApplications(params = {}) {
  return apiRequest(`/funding/applications/${toQueryString(params)}`);
}

/** GET /funding/applications/:id/ */
export function getApplication(id) {
  return apiRequest(`/funding/applications/${id}/`);
}

/**
 * POST /funding/applications/ — creates a real, persisted application row.
 * Send as FormData when a pitch deck file is attached (multipart), otherwise JSON.
 */
export function applyToProgram({ program, startup, amountRequested, useOfFunds, pitchDeckFile }) {
  if (pitchDeckFile) {
    const form = new FormData();
    form.append("program", program);
    form.append("startup", startup);
    form.append("amount_requested", amountRequested);
    form.append("use_of_funds", useOfFunds || "");
    form.append("pitch_deck", pitchDeckFile);
    form.append("status", "submitted");
    return apiRequest("/funding/applications/", { method: "POST", body: form });
  }
  return apiRequest("/funding/applications/", {
    method: "POST",
    body: {
      program,
      startup,
      amount_requested: amountRequested,
      use_of_funds: useOfFunds || "",
      status: "submitted",
    },
  });
}
