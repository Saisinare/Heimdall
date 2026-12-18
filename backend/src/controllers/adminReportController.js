import { httpError } from '../httpError.js';
import Report from '../models/Report.js';
import Team from '../models/Team.js';
import { findSimilarReports } from '../services/semanticMatcher.js';
import { NEEDS_TRIAGE } from '../services/teamMatcher.js';
import { createTicketFor } from '../services/ticketCreator.js';

// Find a report, but only inside the admin's own organization.
async function findReport(req) {
  const report = await Report.findOne({
    organizationId: req.organization._id,
    reference: req.params.reference,
  });
  if (!report) throw httpError(404, 'No report has this reference');
  return report;
}

// Change a report only if nobody has reviewed it yet. Checking and changing in
// one step means two admins cannot both review the same report.
async function reviewReport(report, changes) {
  const updated = await Report.findOneAndUpdate(
    { _id: report._id, reviewStatus: 'awaiting-review' },
    changes,
    { returnDocument: 'after' },
  );
  if (!updated) throw httpError(409, 'This report has already been reviewed');
  return updated;
}

// How many reports point to each original, for example { "REP-101": 2 }.
async function countDuplicates(organizationId) {
  const groups = await Report.aggregate([
    { $match: { organizationId, duplicateOf: { $ne: null } } },
    { $group: { _id: '$duplicateOf', count: { $sum: 1 } } },
  ]);
  return Object.fromEntries(groups.map((group) => [group._id, group.count]));
}

// The link to the ticket, or null. The fake Jira has no pages to open.
function jiraUrl(report, organization) {
  const isFake = report.jiraKey?.startsWith('DEMO-');
  if (!report.jiraKey || isFake || !organization.jira?.baseUrl) return null;
  return `${organization.jira.baseUrl}/browse/${encodeURIComponent(report.jiraKey)}`;
}

// What the admin pages receive. The embedding is left out: it is 384 numbers
// that mean nothing to a person.
function toAdminView(report, duplicates, organization) {
  const { _id, __v, organizationId, embedding, jiraAttemptAt, ...fields } = report.toObject();
  return {
    ...fields,
    jiraUrl: jiraUrl(report, organization),
    reportCount: 1 + (duplicates[report.reference] ?? 0),
  };
}

async function sendReport(req, res, report) {
  const duplicates = await countDuplicates(req.organization._id);
  res.json(toAdminView(report, duplicates, req.organization));
}

const createTicket = (req, report) =>
  createTicketFor(report, () => req.app.locals.jiraFor(req.organization));

// GET /api/admin/reports
export async function listReports(req, res) {
  const organizationId = req.organization._id;
  const [reports, duplicates] = await Promise.all([
    Report.find({ organizationId }).select('-embedding').sort({ createdAt: -1 }),
    countDuplicates(organizationId),
  ]);
  res.json(reports.map((report) => toAdminView(report, duplicates, req.organization)));
}

// GET /api/admin/reports/:reference
export async function getReport(req, res) {
  const report = await findReport(req);

  const organizationId = req.organization._id;

  // Only earlier reports that could be the original are worth showing.
  const [earlier, duplicates] = await Promise.all([
    Report.find({
      organizationId,
      createdAt: { $lt: report.createdAt },
      reviewStatus: { $in: ['awaiting-review', 'approved'] },
    }).select('reference title team reviewStatus lastKnownStatus embedding'),
    countDuplicates(organizationId),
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

  res.json({ ...toAdminView(report, duplicates, req.organization), similarReports });
}

// POST /api/admin/reports/:reference/approve   body: { team } (optional)
export async function approveReport(req, res) {
  const report = await findReport(req);
  const organizationId = req.organization._id;
  const team = req.body?.team ?? report.team;
  const changes = { reviewStatus: 'approved' };

  if (team !== report.team) {
    const isKnown =
      typeof team === 'string' &&
      (team === NEEDS_TRIAGE || (await Team.exists({ organizationId, name: team })));
    if (!isKnown) throw httpError(400, 'Choose a team from the list');

    changes.team = team;
    changes.matchReason = `Chosen by an admin. The suggestion was ${report.team}: ${report.matchReason}`;
  }

  await reviewReport(report, changes);

  // If Jira fails, the report stays approved and pending, with the reason in lastError.
  await sendReport(req, res, await createTicket(req, report));
}

// POST /api/admin/reports/:reference/duplicate   body: { originalReference }
export async function markDuplicate(req, res) {
  const report = await findReport(req);
  const organizationId = req.organization._id;
  const originalReference = req.body?.originalReference;

  if (typeof originalReference !== 'string') throw httpError(400, 'Choose the original report');
  if (originalReference === report.reference) {
    throw httpError(400, 'A report cannot be a duplicate of itself');
  }

  const original = await Report.findOne({ organizationId, reference: originalReference });
  if (!original) throw httpError(400, 'The original report does not exist');
  if (['duplicate', 'rejected'].includes(original.reviewStatus)) {
    throw httpError(400, `${original.reference} is ${original.reviewStatus}, so choose another`);
  }

  const updated = await reviewReport(report, {
    reviewStatus: 'duplicate',
    duplicateOf: original.reference,
  });

  // Reports already linked to this one now belong to the new original.
  await Report.updateMany(
    { organizationId, duplicateOf: report.reference },
    { duplicateOf: original.reference },
  );

  await sendReport(req, res, updated);
}

// POST /api/admin/reports/:reference/reject
export async function rejectReport(req, res) {
  const report = await findReport(req);
  await sendReport(req, res, await reviewReport(report, { reviewStatus: 'rejected' }));
}

// POST /api/admin/reports/:reference/retry
export async function retryReport(req, res) {
  const report = await findReport(req);
  if (report.reviewStatus !== 'approved') {
    throw httpError(409, 'Only approved reports can be sent to Jira');
  }
  await sendReport(req, res, await createTicket(req, report));
}
