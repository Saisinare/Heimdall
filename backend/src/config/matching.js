// Cut-offs for comparing meanings. Scores run from about 0 (unrelated) to 1 (same).
// "npm run accuracy" shows the scores these were chosen from.

// A team description must score at least this much to be chosen...
export const MIN_TEAM_SIMILARITY = 0.3;

// ...and be ahead of the second team by at least this much.
export const MIN_TEAM_LEAD = 0.1;

// An earlier report must score at least this much to be shown as similar.
export const MIN_REPORT_SIMILARITY = 0.4;

// The most similar reports to show the admin.
export const MAX_SIMILAR_REPORTS = 5;
