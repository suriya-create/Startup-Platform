import { apiRequest } from "./client";

/** GET /profiles/ — public listing (backend scopes to is_public=true) */
export function listProfiles(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/profiles/${qs ? `?${qs}` : ""}`, { auth: false });
}

export function getProfile(id) {
  return apiRequest(`/profiles/${id}/`, { auth: false });
}

/** POST /profiles/ — backend sets `user` to the authenticated caller */
export function createProfile(payload) {
  return apiRequest("/profiles/", { method: "POST", body: toApiFields(payload) });
}

export function updateProfile(id, payload) {
  return apiRequest(`/profiles/${id}/`, { method: "PATCH", body: toApiFields(payload) });
}

function toApiFields({ headline, bio, location, website, linkedinUrl, skills, experienceYears }) {
  const body = {};
  if (headline !== undefined) body.headline = headline;
  if (bio !== undefined) body.bio = bio;
  if (location !== undefined) body.location = location;
  if (website !== undefined) body.website = website;
  if (linkedinUrl !== undefined) body.linkedin_url = linkedinUrl;
  if (skills !== undefined) body.skills = skills;
  if (experienceYears !== undefined) body.experience_years = experienceYears;
  return body;
}
