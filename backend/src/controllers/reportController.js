import { httpError } from '../httpError.js';
import Organization from '../models/Organization.js';
import Report from '../models/Report.js';
import Team from '../models/Team.js';
import { chooseTeam } from '../services/teamChooser.js';

// Add 1 and read the new number in a single step, so two reports sent at the
// same moment can never get the same reference.
async function nextReference(organizationId) {
  const organization = await Organization.findOneAndUpdate(
    { _id: organizationId },
    { $inc: { lastReportNumber: 1 } },
    { returnDocument: 'after' },
  );
  return `REP-${organization.lastReportNumber}`;
}

// POST /api/organizations/:slug/reports
export async function submitReport(req, res) {
  const organizationId = req.organization._id;
  const teams = await Team.find({ organizationId });
  const match = await chooseTeam(req.report, teams, req.app.locals.embed);
  const reference = await nextReference(organizationId);

  await Report.create({ ...req.report, ...match, organizationId, reference });

  // The user gets only the reference, never the team or other internal details.
  res.status(201).json({ reference });
}

// Work out what the user should see. "upToDate" is false if Jira could not be asked.
async function readStatus(report, getJira) {
  if (report.reviewStatus === 'rejected') return { status: 'Closed', upToDate: true };
  if (!report.jiraKey) return { status: 'Received', upToDate: true };

  // Made before the organization connected Jira, so the real Jira does not know it.
  if (report.jiraKey.startsWith('DEMO-')) return { status: 'Open', upToDate: true };

  try {
    const status = await getJira().getTicketStatus(report.jiraKey);
    await Report.updateOne({ _id: report._id }, { lastKnownStatus: status });
    return { status, upToDate: true };
  } catch (error) {
    console.error(`Could not read the status of ${report.reference}:`, error.message);
    return { status: report.lastKnownStatus, upToDate: false };
  }
}

// GET /api/organizations/:slug/reports/:reference/status
export async function getReportStatus(req, res) {
  const reference = req.params.reference.toUpperCase();
  const organizationId = req.organization._id;
  const report = await Report.findOne({ organizationId, reference });
  if (!report) throw httpError(404, 'No report has this reference');

  // A duplicate has no ticket of its own, so it shows the original's status.
  const original =
    report.duplicateOf && (await Report.findOne({ organizationId, reference: report.duplicateOf }));
  const { status, upToDate } = await readStatus(original || report, () =>
    req.app.locals.jiraFor(req.organization),
  );

  // Only these three. Never the Jira key, the link or the original's reference.
  res.json({ reference, status, upToDate });
}
