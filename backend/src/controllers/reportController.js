import { httpError } from '../httpError.js';
import Counter from '../models/Counter.js';
import Report from '../models/Report.js';
import Team from '../models/Team.js';
import { chooseTeam } from '../services/teamChooser.js';

// Add 1 and read the new number in a single step, so two reports sent at the
// same moment can never get the same reference.
async function nextReference() {
  const counter = await Counter.findOneAndUpdate(
    { _id: 'report' },
    { $inc: { lastNumber: 1 } },
    { returnDocument: 'after', upsert: true },
  );
  return `REP-${counter.lastNumber}`;
}

// POST /api/reports
export async function submitReport(req, res) {
  const teams = await Team.find();
  const match = await chooseTeam(req.report, teams, req.app.locals.embed);
  const reference = await nextReference();

  await Report.create({ ...req.report, ...match, reference });

  // The user gets only the reference, never the team or other internal details.
  res.status(201).json({ reference });
}

// Work out what the user should see. "upToDate" is false if Jira could not be asked.
async function readStatus(report, jira) {
  if (report.reviewStatus === 'rejected') return { status: 'Closed', upToDate: true };
  if (!report.jiraKey) return { status: 'Received', upToDate: true };

  try {
    const status = await jira.getTicketStatus(report.jiraKey);
    await Report.updateOne({ reference: report.reference }, { lastKnownStatus: status });
    return { status, upToDate: true };
  } catch (error) {
    console.error(`Could not read the status of ${report.reference}:`, error.message);
    return { status: report.lastKnownStatus, upToDate: false };
  }
}

// GET /api/reports/:reference/status
export async function getReportStatus(req, res) {
  const reference = req.params.reference.toUpperCase();
  const report = await Report.findOne({ reference });
  if (!report) throw httpError(404, 'No report has this reference');

  // A duplicate has no ticket of its own, so it shows the original's status.
  const original = report.duplicateOf && (await Report.findOne({ reference: report.duplicateOf }));
  const { status, upToDate } = await readStatus(original || report, req.app.locals.jira);

  // Only these three. Never the Jira key, the link or the original's reference.
  res.json({ reference, status, upToDate });
}
