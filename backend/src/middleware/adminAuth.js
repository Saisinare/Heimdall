import { createHash, timingSafeEqual } from 'node:crypto';
import { httpError } from '../httpError.js';

const hash = (text) => createHash('sha256').update(text).digest();

// Let the request through only if it carries the admin password.
export function adminAuth(req, res, next) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) console.error('ADMIN_PASSWORD is not set in .env, so nobody can be an admin');

  const given = req.get('x-admin-password') ?? '';

  // timingSafeEqual always takes the same time, so the reply time gives no hints
  // about the password. It needs equal lengths, which hashing guarantees.
  if (!expected || !timingSafeEqual(hash(given), hash(expected))) {
    return next(httpError(401, 'Wrong admin password'));
  }
  next();
}
