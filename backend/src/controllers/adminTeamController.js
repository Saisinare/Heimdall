import mongoose from 'mongoose';
import { httpError } from '../httpError.js';
import Report from '../models/Report.js';
import Team from '../models/Team.js';
import { embedDescription } from '../services/embeddingService.js';
import { NEEDS_TRIAGE } from '../services/teamMatcher.js';
import { toSlug } from '../slug.js';

const HIDDEN = '-descriptionEmbeddings -organizationId -__v'; // of no use to a person

const readText = (value) => (typeof value === 'string' ? value.trim() : '');

function checkDescription(description) {
  if (!/\p{L}/u.test(description)) return 'Describe what this team fixes';
  if (description.length > 5000) return 'Use 5000 characters or fewer';
  return null;
}

// Find a team, but only inside the admin's own organization.
async function findTeam(req) {
  const { id } = req.params;
  const organizationId = req.organization._id;
  const team = mongoose.isValidObjectId(id) && (await Team.findOne({ _id: id, organizationId }));
  if (!team) throw httpError(404, 'This team does not exist');
  return team;
}

// GET /api/admin/teams
export async function listTeams(req, res) {
  res.json(await Team.find({ organizationId: req.organization._id }).select(HIDDEN).sort('name'));
}

// POST /api/admin/teams   body: { name, description }
export async function createTeam(req, res) {
  const organizationId = req.organization._id;
  const name = readText(req.body?.name);
  const description = readText(req.body?.description);
  const slug = toSlug(name);
  const jiraLabel = `team-${slug}`;

  const errors = {};
  if (slug === '' || name.length > 50) {
    errors.name = 'Enter a name of up to 50 characters, with letters or numbers';
  } else if (slug === toSlug(NEEDS_TRIAGE) || (await Team.exists({ organizationId, jiraLabel }))) {
    errors.name = 'This name is already used';
  }
  const descriptionError = checkDescription(description);
  if (descriptionError) errors.description = descriptionError;
  if (Object.keys(errors).length > 0) {
    throw httpError(400, 'Please check the highlighted fields', errors);
  }

  const descriptionEmbeddings = await embedDescription(description, req.app.locals.embed);
  const team = await Team.create({
    organizationId,
    name,
    jiraLabel,
    description,
    descriptionEmbeddings,
  });
  res.status(201).json(await Team.findById(team._id).select(HIDDEN));
}

// PUT /api/admin/teams/:id   body: { description }
export async function updateTeam(req, res) {
  const team = await findTeam(req);
  const description = readText(req.body?.description);
  const error = checkDescription(description);
  if (error) throw httpError(400, 'Please check the highlighted fields', { description: error });

  // A new description has a new meaning, so its numbers must be worked out again.
  if (description !== team.description) {
    team.description = description;
    team.descriptionEmbeddings = await embedDescription(description, req.app.locals.embed);
    await team.save();
  }
  res.json(await Team.findById(team._id).select(HIDDEN));
}

// DELETE /api/admin/teams/:id
export async function deleteTeam(req, res) {
  const team = await findTeam(req);

  // These reports still need the team's Jira label.
  const unfinished = await Report.countDocuments({
    organizationId: req.organization._id,
    team: team.name,
    $or: [
      { reviewStatus: 'awaiting-review' },
      { reviewStatus: 'approved', jiraStatus: 'pending' },
    ],
  });
  if (unfinished > 0) {
    throw httpError(409, `${team.name} still has ${unfinished} unfinished report(s)`);
  }

  await team.deleteOne();
  res.json({ deleted: team.name });
}
