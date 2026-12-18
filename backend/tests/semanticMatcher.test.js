import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  MAX_SIMILAR_REPORTS,
  MIN_REPORT_SIMILARITY,
  MIN_TEAM_LEAD,
  MIN_TEAM_SIMILARITY,
} from '../src/config/matching.js';
import {
  findSimilarReports,
  matchByDescription,
  similarity,
} from '../src/services/semanticMatcher.js';

// These tests use tiny made-up embeddings, so they need no model or download.
// The bug is [1, 0], so a team or report [x, 0] has a similarity of exactly x.
const bug = [1, 0];
const team = (name, score) => ({
  name,
  description: `${name} bugs`,
  descriptionEmbeddings: [[score, 0]],
});
const report = (reference, score) => ({ reference, embedding: [score, 0] });

test('similarity is 1 for the same meaning and 0 for unrelated', () => {
  assert.equal(similarity([1, 0], [1, 0]), 1);
  assert.equal(similarity([1, 0], [0, 1]), 0);
});

test('similarity is 0 when an embedding is missing', () => {
  assert.equal(similarity([1, 0], []), 0);
  assert.equal(similarity([], []), 0);
});

test('picks the team with the closest description and says why', () => {
  const result = matchByDescription(bug, [team('Frontend', 0.1), team('Backend', 0.9)]);

  assert.deepEqual(result, {
    team: 'Backend',
    matchMethod: 'description',
    score: 0.9,
    matchReason: 'Closest to "Backend bugs" (0.90)',
  });
});

test('uses the best matching sentence of a description', () => {
  const backend = {
    name: 'Backend',
    description: 'Emails. Payments',
    descriptionEmbeddings: [[0, 1], [0.9, 0]],
  };
  const result = matchByDescription(bug, [team('Frontend', 0.5), backend]);

  assert.equal(result.team, 'Backend');
  assert.equal(result.score, 0.9);
  assert.match(result.matchReason, /Payments/);
});

test('needs triage when no description is close enough', () => {
  const result = matchByDescription(bug, [team('Backend', MIN_TEAM_SIMILARITY - 0.01)]);

  assert.equal(result.team, 'Needs Triage');
  assert.equal(result.matchMethod, 'none');
});

test('needs triage when the top two teams are too close', () => {
  const result = matchByDescription(bug, [
    team('Backend', 0.9),
    team('Mobile', 0.9 - MIN_TEAM_LEAD / 2),
  ]);

  assert.equal(result.team, 'Needs Triage');
  assert.equal(result.matchReason, 'Too close to call between Backend and Mobile');
});

test('needs triage when there are no teams or no embeddings yet', () => {
  assert.equal(matchByDescription(bug, []).team, 'Needs Triage');
  assert.equal(
    matchByDescription(bug, [{ name: 'Backend', description: 'Payments', descriptionEmbeddings: [] }]).team,
    'Needs Triage',
  );
});

test('finds similar reports, most similar first', () => {
  const found = findSimilarReports(bug, [
    report('REP-101', MIN_REPORT_SIMILARITY - 0.01),
    report('REP-102', 0.8),
    report('REP-103', 0.95),
  ]);

  assert.deepEqual(
    found.map((result) => result.report.reference),
    ['REP-103', 'REP-102'],
  );
});

test('shows a limited number of similar reports', () => {
  const many = Array.from({ length: 20 }, (_, i) => report(`REP-${i}`, 0.9));

  assert.equal(findSimilarReports(bug, many).length, MAX_SIMILAR_REPORTS);
});
