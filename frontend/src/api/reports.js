import { callApi } from './client.js';

export function submitReport(report) {
  return callApi('/reports', { method: 'POST', body: report });
}

export function getReportStatus(reference) {
  return callApi(`/reports/${encodeURIComponent(reference)}/status`);
}
