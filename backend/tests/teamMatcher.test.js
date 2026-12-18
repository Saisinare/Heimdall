import assert from 'node:assert/strict';
import { test } from 'node:test';
import { matchTeam } from '../src/services/teamMatcher.js';

// A small set of teams, so these tests do not depend on the seed data.
const teams = [
  {
    name: 'Frontend',
    keywords: [
      { word: 'button', weight: 3 },
      { word: 'page', weight: 1 },
    ],
  },
  {
    name: 'Backend',
    keywords: [
      { word: 'payment', weight: 3 },
      { word: '500', weight: 3 },
      { word: 'sign in', weight: 2 },
    ],
  },
  {
    name: 'Mobile',
    keywords: [
      { word: 'android', weight: 3 },
      { word: 'app', weight: 2 },
    ],
  },
];

test('picks the team with the highest score and says why', () => {
  const result = matchTeam('Payment fails with a 500 error on this page', teams);

  assert.deepEqual(result, {
    team: 'Backend',
    matchMethod: 'keywords',
    score: 6,
    matchReason: 'Matched keywords: payment, 500',
  });
});

test('needs triage when no keyword matches', () => {
  const result = matchTeam('Something is wrong', teams);

  assert.equal(result.team, 'Needs Triage');
  assert.equal(result.matchMethod, 'none');
  assert.equal(result.score, 0);
});

test('needs triage when the top teams tie', () => {
  const result = matchTeam('The button breaks the payment', teams);

  assert.equal(result.team, 'Needs Triage');
  assert.equal(result.matchMethod, 'none');
  assert.equal(result.matchReason, 'Tie between Frontend and Backend, with 3 each');
});

test('a tie between lower teams does not matter', () => {
  const result = matchTeam('Android payment with a 500, then the button broke', teams);

  assert.equal(result.team, 'Backend');
});

test('ignores upper and lower case', () => {
  assert.equal(matchTeam('PAYMENT failed', teams).team, 'Backend');
});

test('matches whole words only', () => {
  // "happened" contains "app", and "payments" contains "payment"
  assert.equal(matchTeam('It happened again', teams).team, 'Needs Triage');
  assert.equal(matchTeam('My payments', teams).team, 'Needs Triage');
});

test('finds words next to punctuation', () => {
  assert.equal(matchTeam('Error (500), payment!', teams).score, 6);
});

test('counts a repeated word once', () => {
  assert.equal(matchTeam('payment payment payment', teams).score, 3);
});

test('counts a keyword once even if the team lists it twice', () => {
  const doubled = [
    {
      name: 'Backend',
      keywords: [
        { word: 'api', weight: 3 },
        { word: 'api', weight: 3 },
      ],
    },
  ];

  assert.equal(matchTeam('The api is down', doubled).score, 3);
});

test('matches keywords made of two words', () => {
  assert.equal(matchTeam('I cannot sign in today', teams).team, 'Backend');
  assert.equal(matchTeam('There is a sign above the door in here', teams).team, 'Needs Triage');
});

test('handles empty text, blank keywords and no teams', () => {
  const blankKeyword = [{ name: 'Backend', keywords: [{ word: '!', weight: 3 }] }];

  assert.equal(matchTeam('', teams).team, 'Needs Triage');
  assert.equal(matchTeam('', blankKeyword).team, 'Needs Triage');
  assert.equal(matchTeam('payment', []).team, 'Needs Triage');
});
