import mongoose from 'mongoose';
import { httpError } from '../httpError.js';
import Team from '../models/Team.js';
import { embedDescription } from '../services/embeddingService.js';

const HIDDEN = '-descriptionEmbeddings -__v'; // numbers that mean nothing to a person

// Check what the admin typed and return a clean copy of it.
export function checkTeam(body) {
  const errors = {};

  const description = typeof body?.description === 'string' ? body.description.trim() : '';
  if (!/\p{L}/u.test(description)) errors.description = 'Describe what this team fixes';
  else if (description.length > 5000) errors.description = 'Use 5000 characters or fewer';

  const keywords = [];
  const rows = Array.isArray(body?.keywords) ? body.keywords : [null];
  for (const row of rows) {
    const word = typeof row?.word === 'string' ? row.word.trim().toLowerCase() : '';
    const weight = row?.weight;
    const isValid =
      /[\p{L}\p{N}]/u.test(word) &&
      word.length <= 50 &&
      Number.isInteger(weight) &&
      weight >= 1 &&
      weight <= 10;

    if (!isValid) errors.keywords = 'Each keyword needs a word and a weight from 1 to 10';
    else if (keywords.some((keyword) => keyword.word === word)) {
      errors.keywords = `"${word}" is listed twice`;
    } else keywords.push({ word, weight });
  }

  return { team: { description, keywords }, errors };
}

// GET /api/admin/teams
export async function listTeams(req, res) {
  res.json(await Team.find().select(HIDDEN).sort('name'));
}

// PUT /api/admin/teams/:id   body: { keywords, description }
export async function updateTeam(req, res) {
  const { id } = req.params;
  const team = mongoose.isValidObjectId(id) && (await Team.findById(id));
  if (!team) throw httpError(404, 'This team does not exist');

  const { team: changes, errors } = checkTeam(req.body);
  if (Object.keys(errors).length > 0) {
    throw httpError(400, 'Please check the highlighted fields', errors);
  }

  // A new description has a new meaning, so its numbers must be worked out again.
  if (changes.description !== team.description) {
    changes.descriptionEmbeddings = await embedDescription(
      changes.description,
      req.app.locals.embed,
    );
  }

  team.set(changes);
  await team.save();
  res.json(await Team.findById(id).select(HIDDEN));
}
