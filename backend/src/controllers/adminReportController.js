import { httpError } from '../httpError.js';
import Report from '../models/Report.js';
import Team from '../models/Team.js';
import { findSimilarReports } from '../services/semanticMatcher.js';
import { NEEDS_TRIAGE } from '../services/teamMatcher.js';
import { createTicketFor } from '../services/ticketCreator.js';

async function findReport(reference) {
  const report = await Report.findOne({ reference });
  if (!report) throw httpError(404, 'No report has this reference');
  return report;
}

// Change a report only if nobody has reviewed it yet. Checking and changing in
// one step means two admins cannot both review the same report.
async function reviewReport(reference, changes) {
  const report = await Report.findOneAndUpdate(
    { reference, reviewStatus: 'awaiting-review' },
    changes,
    { returnDocument: 'after' },
  );
  if (!report) throw httpError(409, 'This report has already been reviewed');
  return report;
}

// How many reports point to each original, for example { "REP-101": 2 }.
async function countDuplicates() {
  const groups = await Report.aggregate([
    { $match: { duplicateOf: { $ne: null } } },
    { $group: { _id: '$duplicateOf', count: { $sum: 1 } } },
  ]);
  return Object.fromEntries(groups.map((group) => [group._id, group.count]));
}

function jiraUrl(report, jira) {
  const isFake = report.jiraKey?.startsWith('DEMO-');
  if (!report.jiraKey || isFake) return null;
  try {
    return jira.ticketUrl(report.jiraKey);
  } catch {
    return null; // the Jira settings are missing, which should not break the page
  }
}

// What the admin pages receive. The embedding is left out: it is 384 numbers
// that mean nothing to a person.
function toAdminView(report, duplicates, jira) {
  const { _id, __v, embedding, jiraAttemptAt, ...fields } = report.toObject();
  return {
    ...fields,
    jiraUrl: jiraUrl(report, jira),
    reportCount: 1 + (duplicates[report.reference] ?? 0),
  };
}

async function sendReport(req, res, report) {
  res.json(toAdminView(report, await countDuplicates(), req.app.locals.jira));
}

// GET /api/admin/reports
export async function listReports(req, res) {
  const [reports, duplicates] = await Promise.all([
    Report.find().select('-embedding').sort({ createdAt: -1 }),
    countDuplicates(),
  ]);
  res.json(reports.map((report) => toAdminView(report, duplicates, req.app.locals.jira)));
}

// GET /api/admin/reports/:reference
export async function getReport(req, res) {
  const report = await findReport(req.params.reference);

  // Only earlier reports that could be the original are worth showing.
  const [earlier, duplicates] = await Promise.all([
    Report.find({
      createdAt: { $lt: report.createdAt },
      reviewStatus: { $in: ['awaiting-review', 'approved'] },
    }).select('reference title team reviewStatus lastKnownStatus embedding'),
    countDuplicates(),
  ]);

  const similarReports = findSimilarReports(report.embedding, earlier).map((result) => ({
    reference: result.report.reference,
    title: result.report.title,
    team: result.report.team,
    reviewStatus: result.report.reviewStatus,
    lastKnownStatus: result.report.lastKnownStatus,
    reportCount: 1 + (duplicates[result.report.reference] ?? 0),
    similarity: result.score,
  }));

  res.json({ ...toAdminView(report, duplicates, req.app.locals.jira), similarReports });
}

// POST /api/admin/reports/:reference/approve   body: { team } (optional)
export async function approveReport(req, res) {
  const report = await findReport(req.params.reference);
  const team = req.body?.team ?? report.team;
  const changes = { reviewStatus: 'approved' };

  if (team !== report.team) {
    const isKnown =
      typeof team === 'string' && (team === NEEDS_TRIAGE || (await Team.exists({ name: team })));
    if (!isKnown) throw httpError(400, 'Choose a team from the list');

    changes.team = team;
    changes.matchReason = `Chosen by an admin. The suggestion was ${report.team}: ${report.matchReason}`;
  }

  await reviewReport(report.reference, changes);

  // If Jira fails, the report stays approved and pending, with the reason in lastError.
  await sendReport(req, res, await createTicketFor(report.reference, req.app.locals.jira));
}

// POST /api/admin/reports/:reference/duplicate   body: { originalReference }
export async function markDuplicate(req, res) {
  const report = await findReport(req.params.reference);
  const originalReference = req.body?.originalReference;

  if (typeof originalReference !== 'string') throw httpError(400, 'Choose the original report');
  if (originalReference === report.reference) {
    throw httpError(400, 'A report cannot be a duplicate of itself');
  }

  const original = await Report.findOne({ reference: originalReference });
  if (!original) throw httpError(400, 'The original report does not exist');
  if (['duplicate', 'rejected'].includes(original.reviewStatus)) {
    throw httpError(400, `${original.reference} is ${original.reviewStatus}, so choose another`);
  }

  const updated = await reviewReport(report.reference, {
    reviewStatus: 'duplicate',
    duplicateOf: original.reference,
  });

  // Reports already linked to this one now belong to the new original.
  await Report.updateMany(
    { duplicateOf: report.reference },
    { duplicateOf: original.reference },
  );

  await sendReport(req, res, updated);
}

// POST /api/admin/reports/:reference/reject
export async function rejectReport(req, res) {
  const report = await findReport(req.params.reference);
  await sendReport(req, res, await reviewReport(report.reference, { reviewStatus: 'rejected' }));
}

// POST /api/admin/reports/:reference/retry
export async function retryReport(req, res) {
  const report = await findReport(req.params.reference);
  if (report.reviewStatus !== 'approved') {
    throw httpError(409, 'Only approved reports can be sent to Jira');
  }
  await sendReport(req, res, await createTicketFor(report.reference, req.app.locals.jira));
}
