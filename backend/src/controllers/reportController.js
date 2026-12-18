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
