import { callApi } from './client.js';

// Public calls. "slug" is the organization's name in the link, such as "acme" in /o/acme.
const path = (slug) => `/organizations/${encodeURIComponent(slug)}`;

export const getOrganization = (slug) => callApi(path(slug));

export const submitReport = (slug, report) =>
  callApi(`${path(slug)}/reports`, { method: 'POST', body: report });

export const getReportStatus = (slug, reference) =>
  callApi(`${path(slug)}/reports/${encodeURIComponent(reference)}/status`);
