import { callApi } from './client.js';

// The password is kept only until this browser tab is closed.
const STORAGE_KEY = 'heimdall-admin-password';
export const SIGNED_OUT = 'heimdall-signed-out';

export const isSignedIn = () => sessionStorage.getItem(STORAGE_KEY) !== null;

export function signOut() {
  sessionStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event(SIGNED_OUT)); // tells AdminLayout to ask again
}

async function callAdmin(path, options) {
  try {
    const password = sessionStorage.getItem(STORAGE_KEY) ?? '';
    return await callApi(`/admin${path}`, {
      ...options,
      headers: { 'x-admin-password': password },
    });
  } catch (error) {
    if (error.status === 401) signOut();
    throw error;
  }
}

// Try the password on a real admin route, and forget it again if that fails.
export async function signIn(password) {
  sessionStorage.setItem(STORAGE_KEY, password);
  try {
    await callAdmin('/teams');
  } catch (error) {
    sessionStorage.removeItem(STORAGE_KEY);
    throw error;
  }
}

const reportPath = (reference) => `/reports/${encodeURIComponent(reference)}`;

export const listReports = () => callAdmin('/reports');
export const getReport = (reference) => callAdmin(reportPath(reference));

export const approveReport = (reference, team) =>
  callAdmin(`${reportPath(reference)}/approve`, { method: 'POST', body: { team } });

export const markDuplicate = (reference, originalReference) =>
  callAdmin(`${reportPath(reference)}/duplicate`, { method: 'POST', body: { originalReference } });

export const rejectReport = (reference) =>
  callAdmin(`${reportPath(reference)}/reject`, { method: 'POST' });

export const retryReport = (reference) =>
  callAdmin(`${reportPath(reference)}/retry`, { method: 'POST' });

export const listTeams = () => callAdmin('/teams');

export const updateTeam = (id, team) => callAdmin(`/teams/${id}`, { method: 'PUT', body: team });
