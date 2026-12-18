import { startingTeams } from '../data/startingTeams.js';
import { httpError } from '../httpError.js';
import Organization from '../models/Organization.js';
import Team from '../models/Team.js';
import { createLoginToken } from '../security/loginToken.js';
import { hashPassword, isPasswordCorrect } from '../security/password.js';
import { embedDescription } from '../services/embeddingService.js';
import { toSlug } from '../slug.js';

const readText = (value) => (typeof value === 'string' ? value.trim() : '');

// Check the sign up form and return a clean copy of it.
function checkSignUp(body) {
  const name = readText(body?.name);
  const adminEmail = readText(body?.adminEmail).toLowerCase();
  const password = typeof body?.password === 'string' ? body.password : '';
  const errors = {};

  if (toSlug(name) === '' || name.length > 60) {
    errors.name = 'Enter a name of up to 60 characters, with letters or numbers';
  }
  if (!/^\S+@\S+\.\S+$/.test(adminEmail) || adminEmail.length > 200) {
    errors.adminEmail = 'Enter a valid email address';
  }
  if (password.length < 8 || password.length > 200) {
    errors.password = 'Use between 8 and 200 characters';
  }
  return { name, adminEmail, password, errors };
}

const toReply = (organization) => ({
  token: createLoginToken(organization._id),
  organization: { name: organization.name, slug: organization.slug },
});

// POST /api/auth/signup   body: { name, adminEmail, password }
export async function signUp(req, res) {
  const { name, adminEmail, password, errors } = checkSignUp(req.body);
  if (Object.keys(errors).length > 0) {
    throw httpError(400, 'Please check the highlighted fields', errors);
  }

  // Prepare the teams first, so a failure here does not leave half an organization.
  const teams = [];
  for (const team of startingTeams) {
    const descriptionEmbeddings = await embedDescription(team.description, req.app.locals.embed);
    teams.push({ ...team, descriptionEmbeddings });
  }

  let organization;
  try {
    const passwordHash = await hashPassword(password);
    organization = await Organization.create({ name, slug: toSlug(name), adminEmail, passwordHash });
  } catch (error) {
    if (error.code !== 11000) throw error; // 11000 means a unique value is already used
    const fields = error.keyPattern.slug
      ? { name: 'This name is already used' }
      : { adminEmail: 'This email is already used' };
    throw httpError(409, 'Please check the highlighted fields', fields);
  }

  await Team.insertMany(teams.map((team) => ({ ...team, organizationId: organization._id })));
  res.status(201).json(toReply(organization));
}

// POST /api/auth/login   body: { adminEmail, password }
export async function logIn(req, res) {
  const adminEmail = readText(req.body?.adminEmail).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const organization = await Organization.findOne({ adminEmail });

  // The same message for both mistakes, so it gives no hints.
  if (!organization || !(await isPasswordCorrect(password, organization.passwordHash))) {
    throw httpError(401, 'Wrong email or password');
  }
  res.json(toReply(organization));
}
