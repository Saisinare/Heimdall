import { rateLimit } from 'express-rate-limit';
import { httpError } from '../httpError.js';

// Stops one person from flooding the public form with reports.
export const limitReports = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: (req) => req.app.locals.reportLimit,
  standardHeaders: true,
  legacyHeaders: false,

  // Pass it to our error handler, so the reply has the same format as other errors.
  handler: (req, res, next) => {
    next(httpError(429, 'Too many reports. Please try again in a few minutes'));
  },
});
