import { httpError } from '../httpError.js';
import Organization from '../models/Organization.js';

// Public routes have no login, so the organization comes from the link.
export async function findOrganization(req, res, next) {
  req.organization = await Organization.findOne({ slug: req.params.slug.toLowerCase() });
  if (!req.organization) throw httpError(404, 'No organization has this link');
  next();
}
