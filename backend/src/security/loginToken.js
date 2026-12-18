import jwt from 'jsonwebtoken';

// After signing in, the browser sends this token with every admin call. It says
// which organization the admin belongs to, and JWT_SECRET stops anyone faking one.
export function createLoginToken(organizationId) {
  return jwt.sign({ organizationId: String(organizationId) }, process.env.JWT_SECRET, {
    expiresIn: '8h',
  });
}

// Throws an error if the token is missing, fake or too old.
export function readLoginToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }).organizationId;
}
