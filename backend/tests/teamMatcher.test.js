import assert from 'node:assert/strict';
import { test } from 'node:test';
import { matchTeam } from '../src/services/teamChooser.js';
import { findSharedWords, matchByWords } from '../src/services/teamMatcher.js';

const teams = [
  { name: 'Backend', description: 'Payments fail. The page is slow.', descriptionEmbeddings: [[1, 0], [0.8, 0]] },
  { name: 'Mobile', description: 'The phone app crashes. A page is blank.', descriptionEmbeddings: [[0, 1], [0, 0.8]] },
];

const wordsFor = (text, name) => findSharedWords(text, teams).find((team) => team.name === name).words;

test('picks the team that shares the most words, and says which', () => {
  assert.deepEqual(matchByWords('My phone app shows a payment', teams), {
    team: 'Mobile',
    matchMethod: 'words',
    score: 2,
    matchReason: 'Shared words: phone, app',
  });
});

test('ignores case, punctuation and a plural s', () => {
  assert.deepEqual(wordsFor('PAYMENT!!!', 'Backend'), ['payment']);
});

test('matches whole words only', () => {
  assert.deepEqual(wordsFor('I am happy with the microphone', 'Mobile'), []);
});

test('counts each word once', () => {
  assert.deepEqual(wordsFor('phone phone phone', 'Mobile'), ['phone']);
});

test('ignores common words and words used by more than one team', () => {
  assert.equal(matchByWords('The page is wrong, please help', teams).matchReason, 'No shared words');
});

test('needs triage on a tie, and when there are no teams', () => {
  assert.equal(matchByWords('phone payment', teams).team, 'Needs Triage');
  assert.equal(matchByWords('phone', []).team, 'Needs Triage');
});

test('meaning decides first, even if the words point elsewhere', () => {
  const result = matchTeam('phone app', [1, 0], teams);

  assert.equal(result.team, 'Backend');
  assert.equal(result.matchMethod, 'description');
});

test('the reason shows the closest sentence and the shared words', () => {
  const { matchReason } = matchTeam('payments', [1, 0], teams);
  assert.equal(matchReason, 'Closest to "Payments fail" (1.00). Shared words: payments');
});

test('shared words decide when the meaning is unclear', () => {
  const result = matchTeam('phone', [0, 0], teams);

  assert.equal(result.team, 'Mobile');
  assert.equal(result.matchMethod, 'words');
  assert.equal(result.matchReason, 'No team description was close enough. Shared words: phone');
});

test('needs triage when neither meaning nor words help', () => {
  assert.equal(matchTeam('It does not work', [0, 0], teams).team, 'Needs Triage');
});
