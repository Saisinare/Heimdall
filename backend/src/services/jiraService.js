import { buildTicket } from './jiraTicket.js';

const TIMEOUT_MS = 10_000;

// Jira status names can be renamed by anyone, but these category keys cannot.
const STATUS_BY_CATEGORY = { new: 'Open', indeterminate: 'In Progress', done: 'Resolved' };

// Jira explains most refusals in the reply, for example "Specify a valid issue type".
async function explainFailure(response) {
  if (response.status === 429) return 'Jira is busy (429). Try again later';

  const body = await response.json().catch(() => ({}));
  const reasons = [...(body.errorMessages ?? []), ...Object.values(body.errors ?? {})];
  return [`Jira replied with ${response.status}`, ...reasons].join('. ');
}

// Every call to Jira goes through here: login, timeout and errors in one place.
async function callJira({ baseUrl, email, token }, path, options = {}) {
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
async function createTicket(settings, report, jiraLabel) {
  const ticket = await callJira(settings, '/rest/api/3/issue', {
    method: 'POST',
    body: JSON.stringify(buildTicket(report, jiraLabel, settings.projectKey)),
  });

  if (!ticket.key) throw new Error('Jira did not return a ticket key');
  return ticket.key;
}

// Read a ticket's status as one of our own words: Open, In Progress or Resolved.
async function getTicketStatus(settings, key) {
  const path = `/rest/api/3/issue/${encodeURIComponent(key)}?fields=status`;
  const ticket = await callJira(settings, path);
  return STATUS_BY_CATEGORY[ticket.fields?.status?.statusCategory?.key] ?? 'Open';
}

// The two actions for one organization's Jira. demoJiraService.js has the same two.
export function connectJira(settings) {
  return {
    createTicket: (report, jiraLabel) => createTicket(settings, report, jiraLabel),
    getTicketStatus: (key) => getTicketStatus(settings, key),
  };
}

// Used before saving settings. Throws an error that says what is wrong.
export async function testJira(settings) {
  const project = await callJira(settings, `/rest/api/3/project/${settings.projectKey}`);
  if (!project.issueTypes?.some((type) => type.name === 'Bug')) {
    throw new Error('This Jira space has no "Bug" work type. Add it and try again');
  }
}
