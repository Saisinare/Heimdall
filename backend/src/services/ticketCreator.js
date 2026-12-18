import Report from '../models/Report.js';
import Team from '../models/Team.js';
import { NEEDS_TRIAGE_LABEL } from './teamMatcher.js';

// Longer than the 10 seconds Jira is given to reply.
const ATTEMPT_LASTS_MS = 30_000;

// Create the Jira ticket for an approved report and return the updated report.
// Safe to call again: it does nothing if the report already has a ticket.
// "getJira" is a function, so a problem with the settings is also saved as the reason.
export async function createTicketFor({ _id, organizationId }, getJira) {
  const now = new Date();

  // Claim the report in one step. If two clicks arrive together, only the first
  // finds it unclaimed, so only one ticket is made. An old claim is ignored, in
  // case the backend stopped halfway through.
  const report = await Report.findOneAndUpdate(
    {
      _id,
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
  if (!report) return Report.findById(_id);

  const team = await Team.findOne({ organizationId, name: report.team });

  let jiraKey;
  try {
    jiraKey = await getJira().createTicket(report, team?.jiraLabel ?? NEEDS_TRIAGE_LABEL);
  } catch (error) {
    // Keep the report as pending, save the reason, and let the admin retry.
    return Report.findOneAndUpdate(
      { _id },
      { lastError: error.message, jiraAttemptAt: null },
      { returnDocument: 'after' },
    );
  }

  return Report.findOneAndUpdate(
    { _id },
    { jiraKey, jiraStatus: 'created', lastKnownStatus: 'Open', lastError: null },
    { returnDocument: 'after' },
  );
}
