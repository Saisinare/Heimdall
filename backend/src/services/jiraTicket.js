const MAX_TITLE_LENGTH = 255; // Jira refuses longer titles

// Jira's API does not accept plain text for the description. It wants a tree of
// headings and paragraphs, called Atlassian Document Format (ADF).
function heading(text) {
  return { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text }] };
}

// One paragraph for each line. Blank lines are dropped, because ADF refuses empty text.
function paragraphs(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')
    .map((line) => ({ type: 'paragraph', content: [{ type: 'text', text: line }] }));
}

function buildDescription(report) {
  const sections = [
    ['Description', report.description],
    ['Page or device', report.pageOrDevice],
    ['Steps to reproduce', report.stepsToReproduce],
    ['Expected result', report.expectedResult],
    ['Actual result', report.actualResult],
    ['Environment', report.environment],
    ['Severity', report.severity],
    ['Why this team', `${report.team}: ${report.matchReason}`],
  ];

  const content = sections
    .filter(([, text]) => text) // end users do not fill in every section
    .flatMap(([title, text]) => [heading(title), ...paragraphs(text)]);

  return { type: 'doc', version: 1, content };
}

// Turn a report into the data Jira needs to create a ticket.
export function buildTicket(report, jiraLabel, projectKey) {
  // A Jira title must be a single line.
  const title = `[${report.reference}] ${report.title}`.replace(/\s+/g, ' ');

  return {
    fields: {
      project: { key: projectKey },
      issuetype: { name: 'Bug' },
      summary: title.slice(0, MAX_TITLE_LENGTH),
      labels: [jiraLabel, report.reporterType],
      description: buildDescription(report),
    },
  };
}
