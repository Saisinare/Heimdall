import { callApi } from './client.js';

// The login is kept only until this browser tab is closed.
const STORAGE_KEY = 'heimdall-login';
export const SIGNED_OUT = 'heimdall-signed-out';

// The saved login: { token, organization: { name, slug } }, or null.
export const getLogin = () => JSON.parse(sessionStorage.getItem(STORAGE_KEY));

export function signOut() {
  sessionStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event(SIGNED_OUT)); // tells AdminLayout to go to the login page
}

async function sendLogin(path, form) {
  const login = await callApi(path, { method: 'POST', body: form });
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(login));
}

export const signUp = (form) => sendLogin('/auth/signup', form);
export const logIn = (form) => sendLogin('/auth/login', form);

async function callAdmin(path, options) {
  try {
    return await callApi(`/admin${path}`, {
      ...options,
      headers: { Authorization: `Bearer ${getLogin()?.token}` },
    });
  } catch (error) {
    if (error.status === 401) signOut();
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

export const createTeam = (team) => callAdmin('/teams', { method: 'POST', body: team });

export const updateTeam = (id, team) => callAdmin(`/teams/${id}`, { method: 'PUT', body: team });

export const deleteTeam = (id) => callAdmin(`/teams/${id}`, { method: 'DELETE' });

export const getSettings = () => callAdmin('/settings');

export const updateJira = (jira) => callAdmin('/settings/jira', { method: 'PUT', body: jira });
