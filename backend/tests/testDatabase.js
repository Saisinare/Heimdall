// Shared by the tests that need MongoDB.
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import Counter from '../src/models/Counter.js';
import Report from '../src/models/Report.js';
import Team from '../src/models/Team.js';

const TEST_DB = 'heimdall_test';

export async function connectTestDB() {
  await connectDB(TEST_DB);
  // The tests delete data, so stop at once if this is not the test database.
  assert.equal(mongoose.connection.name, TEST_DB);
  await Report.init(); // make sure the "unique reference" rule is in place
}

// Start every test with no reports, two teams and the counter at 100.
export async function resetTestDB() {
  assert.equal(mongoose.connection.name, TEST_DB);
  await Promise.all([Report.deleteMany(), Team.deleteMany(), Counter.deleteMany()]);
  await Promise.all([
    Counter.create({ _id: 'report', lastNumber: 100 }),
    Team.create([
      {
        name: 'Backend',
        jiraLabel: 'team-backend',
        description: 'Payments',
        keywords: [
          { word: 'payment', weight: 3 },
          { word: '500', weight: 3 },
        ],
        descriptionEmbeddings: [[0, 1]],
      },
      {
        name: 'Mobile',
        jiraLabel: 'team-mobile',
        description: 'Phone app',
        keywords: [{ word: 'android', weight: 3 }],
        descriptionEmbeddings: [[1, 0]],
      },
    ]),
  ]);
}

// Save a report directly, without going through the form.
export function addReport(reference, changes = {}) {
  return Report.create({
    reference,
    reporterType: 'end-user',
    title: 'Payment fails',
    description: 'I cannot pay',
    pageOrDevice: 'Checkout',
    environment: 'production',
    severity: 'needs-review',
    team: 'Backend',
    matchMethod: 'keywords',
    matchReason: 'Matched keywords: payment',
    score: 3,
    embedding: [1, 0],
    ...changes,
  });
}
