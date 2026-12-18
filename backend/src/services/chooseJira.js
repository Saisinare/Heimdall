import * as demoJira from './demoJiraService.js';
import * as realJira from './jiraService.js';

// JIRA_MODE in .env decides which one is used. Demo is the safe default.
export function chooseJira(mode = 'demo') {
  if (mode === 'demo') return demoJira;
  if (mode === 'real') return realJira;
  throw new Error('JIRA_MODE must be "demo" or "real"');
}
