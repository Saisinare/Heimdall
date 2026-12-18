import { httpError } from '../httpError.js';
import Organization from '../models/Organization.js';
import { readLoginToken } from '../security/loginToken.js';

// Let the request through only with a valid login token. Every admin route then uses
// req.organization, so an admin can only ever reach their own organization's data.
export async function adminAuth(req, res, next) {
  let organizationId;
  try {
    organizationId = readLoginToken(req.get('Authorization')?.replace('Bearer ', ''));
  } catch {
    throw httpError(401, 'Please log in');
  }

  req.organization = await Organization.findById(organizationId);
  if (!req.organization) throw httpError(401, 'Please log in');
  next();
}
