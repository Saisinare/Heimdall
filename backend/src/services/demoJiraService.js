// FAKE JIRA. Nothing here contacts the real Jira. It lets people run the project
// without a Jira account. It has the same functions as jiraService.js.

// REP-101 becomes DEMO-101, so it is easy to see that the ticket is not real.
export async function createTicket(report, jiraLabel) {
  const key = report.reference.replace('REP-', 'DEMO-');
  console.log(`[FAKE JIRA] Created ${key} with labels ${jiraLabel}, ${report.reporterType}`);
  return key;
}

export async function getTicketStatus() {
  return 'Open';
}

// There is no page to open for a fake ticket.
export function ticketUrl() {
  return null;
}
