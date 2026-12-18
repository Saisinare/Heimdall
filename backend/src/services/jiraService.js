import { buildTicket } from './jiraTicket.js';

const TIMEOUT_MS = 10_000;

// Jira status names can be renamed by anyone, but these category keys cannot.
const STATUS_BY_CATEGORY = { new: 'Open', indeterminate: 'In Progress', done: 'Resolved' };

// Read the settings each time they are needed, and say clearly which are missing.
function readSettings() {
  const names = ['JIRA_BASE_URL', 'JIRA_EMAIL', 'JIRA_API_TOKEN', 'JIRA_PROJECT_KEY'];
  const missing = names.filter((name) => !process.env[name]);
  if (missing.length > 0) throw new Error(`Missing in .env: ${missing.join(', ')}`);

  // The token is sent with every call, so never send it without encryption.
  if (!process.env.JIRA_BASE_URL.startsWith('https://')) {
    throw new Error('JIRA_BASE_URL must start with https://');
  }

  return {
    baseUrl: process.env.JIRA_BASE_URL,
    email: process.env.JIRA_EMAIL,
    token: process.env.JIRA_API_TOKEN,
    projectKey: process.env.JIRA_PROJECT_KEY,
  };
}

// Jira explains most refusals in the reply, for example "Specify a valid issue type".
async function explainFailure(response) {
  if (response.status === 429) return 'Jira is busy (429). Try again later';

  const body = await response.json().catch(() => ({}));
  const reasons = [...(body.errorMessages ?? []), ...Object.values(body.errors ?? {})];
  return [`Jira replied with ${response.status}`, ...reasons].join('. ');
}

// Every call to Jira goes through here: login, timeout and errors in one place.
async function callJira(path, options = {}) {
  const { baseUrl, email, token } = readSettings();
  const login = Buffer.from(`${email}:${token}`).toString('base64');

  try {
    const response = await fetch(new URL(path, baseUrl), {
      ...options,
      headers: {
        Authorization: `Basic ${login}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) throw new Error(await explainFailure(response));
    return await response.json();
  } catch (error) {
    if (error.name === 'TimeoutError') throw new Error('Jira did not reply within 10 seconds');
    if (error.message === 'fetch failed') throw new Error('Could not reach Jira');
    throw error;
  }
}

// Create a ticket and return its key, for example "HEIM-12".
export async function createTicket(report, jiraLabel) {
  const { projectKey } = readSettings();
  const ticket = await callJira('/rest/api/3/issue', {
    method: 'POST',
    body: JSON.stringify(buildTicket(report, jiraLabel, projectKey)),
  });

  if (!ticket.key) throw new Error('Jira did not return a ticket key');
  return ticket.key;
}

// Read a ticket's status as one of our own words: Open, In Progress or Resolved.
export async function getTicketStatus(key) {
  const ticket = await callJira(`/rest/api/3/issue/${encodeURIComponent(key)}?fields=status`);
  return STATUS_BY_CATEGORY[ticket.fields?.status?.statusCategory?.key] ?? 'Open';
}

// The link an admin can open. Never send this to the public pages.
export function ticketUrl(key) {
  return new URL(`/browse/${encodeURIComponent(key)}`, readSettings().baseUrl).href;
}
