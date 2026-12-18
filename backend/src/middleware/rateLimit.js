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

// Each status check can call Jira, so one person must not be able to use up
// the number of calls Jira allows us.
export const limitStatusChecks = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  limit: (req) => req.app.locals.statusLimit,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => {
    next(httpError(429, 'Too many checks. Please try again in a minute'));
  },
});

// Stops one person from adding many organizations.
export const limitSignUps = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: (req) => req.app.locals.signUpLimit,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => {
    next(httpError(429, 'Too many sign ups. Please try again in a few minutes'));
  },
});

// Makes guessing a password too slow to work. Only wrong passwords (401) count.
export const limitPasswordGuesses = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: (req) => req.app.locals.passwordLimit,
  skipSuccessfulRequests: true,
  requestWasSuccessful: (req, res) => res.statusCode !== 401,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => {
    next(httpError(429, 'Too many wrong passwords. Try again in 15 minutes'));
  },
});
