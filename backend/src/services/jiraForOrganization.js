import { decrypt } from '../security/encryption.js';
import * as demoJira from './demoJiraService.js';
import { connectJira } from './jiraService.js';

// Use the organization's own Jira, or the fake one until its admin has connected it.
export function jiraForOrganization({ jira }) {
  if (!jira?.encryptedToken) return demoJira;
  return connectJira({
    baseUrl: jira.baseUrl,
    email: jira.email,
    projectKey: jira.projectKey,
    token: decrypt(jira.encryptedToken),
  });
}
