import { httpError } from '../httpError.js';
import { decrypt, encrypt } from '../security/encryption.js';

const readText = (value) => (typeof value === 'string' ? value.trim() : '');

// What the Settings page receives. Never the token, not even the encrypted one.
function toView({ name, slug, jira }) {
  return {
    name,
    slug,
    jira: {
      baseUrl: jira?.baseUrl ?? '',
      email: jira?.email ?? '',
      projectKey: jira?.projectKey ?? '',
      hasToken: Boolean(jira?.encryptedToken),
    },
  };
}

// Return the clean address of a Jira Cloud site, or null. Other addresses are refused,
// so nobody can make our server call a place it should not.
function readJiraUrl(text) {
  if (!URL.canParse(text)) return null;
  const { protocol, hostname, port, origin } = new URL(text);
  const isJira = protocol === 'https:' && hostname.endsWith('.atlassian.net') && port === '';
  return isJira ? origin : null;
}

// GET /api/admin/settings
export function getSettings(req, res) {
  res.json(toView(req.organization));
}

// PUT /api/admin/settings/jira   body: { baseUrl, email, token, projectKey }
export async function updateJira(req, res) {
  const { organization } = req;
  const saved = organization.jira;
  const baseUrl = readJiraUrl(readText(req.body?.baseUrl));
  const email = readText(req.body?.email);
  const projectKey = readText(req.body?.projectKey).toUpperCase();
  let token = readText(req.body?.token);

  // An empty token keeps the saved one, but only for the same Jira account.
  const isSameAccount = saved?.baseUrl === baseUrl && saved?.email === email;
  if (token === '' && saved?.encryptedToken && isSameAccount) token = decrypt(saved.encryptedToken);

  const errors = {};
  if (!baseUrl) errors.baseUrl = 'Use an address like https://yourname.atlassian.net';
  if (!email.includes('@')) errors.email = 'Enter the email you use for Jira';
  if (token === '') errors.token = 'Enter your Jira API token';
  if (!/^[A-Z][A-Z0-9_]*$/.test(projectKey)) errors.projectKey = 'Enter a key such as KAN';
  if (Object.keys(errors).length > 0) {
    throw httpError(400, 'Please check the highlighted fields', errors);
  }

  // Save only settings that really work.
  try {
    await req.app.locals.testJira({ baseUrl, email, token, projectKey });
  } catch (error) {
    throw httpError(400, `Could not connect to Jira. ${error.message}`);
  }

  organization.jira = { baseUrl, email, projectKey, encryptedToken: encrypt(token) };
  await organization.save();
  res.json(toView(organization));
}
