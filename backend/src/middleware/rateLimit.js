import { rateLimit } from 'express-rate-limit';

// Stops one person from flooding the public form with reports.
export const limitReports = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: (req) => req.app.locals.reportLimit,
  standardHeaders: true,
  legacyHeaders: false,

  // Pass it to our error handler, so the reply has the same format as other errors.
  handler: (req, res, next) => {
    const error = new Error('Too many reports. Please try again in a few minutes');
    error.status = 429;
    next(error);
  },
});
