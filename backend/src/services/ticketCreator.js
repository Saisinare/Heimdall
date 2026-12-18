import Report from '../models/Report.js';
import Team from '../models/Team.js';
import { NEEDS_TRIAGE_LABEL } from './teamMatcher.js';

// Longer than the 10 seconds Jira is given to reply.
const ATTEMPT_LASTS_MS = 30_000;

// Create the Jira ticket for an approved report and return the updated report.
// Safe to call again: it does nothing if the report already has a ticket.
export async function createTicketFor(reference, jira) {
  const now = new Date();

  // Claim the report in one step. If two clicks arrive together, only the first
  // finds it unclaimed, so only one ticket is made. An old claim is ignored, in
  // case the backend stopped halfway through.
  const report = await Report.findOneAndUpdate(
    {
      reference,
      reviewStatus: 'approved',
      jiraKey: null,
      $or: [
        { jiraAttemptAt: null },
        { jiraAttemptAt: { $lt: new Date(now.getTime() - ATTEMPT_LASTS_MS) } },
      ],
    },
    { jiraAttemptAt: now },
    { returnDocument: 'after' },
  );
  if (!report) return Report.findOne({ reference });

  const team = await Team.findOne({ name: report.team });

  let jiraKey;
  try {
    jiraKey = await jira.createTicket(report, team?.jiraLabel ?? NEEDS_TRIAGE_LABEL);
  } catch (error) {
    // Keep the report as pending, save the reason, and let the admin retry.
    return Report.findOneAndUpdate(
      { reference },
      { lastError: error.message, jiraAttemptAt: null },
      { returnDocument: 'after' },
    );
  }

  return Report.findOneAndUpdate(
    { reference },
    { jiraKey, jiraStatus: 'created', lastKnownStatus: 'Open', lastError: null },
    { returnDocument: 'after' },
  );
}
