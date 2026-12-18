// Shared by the tests that need MongoDB.
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import Organization from '../src/models/Organization.js';
import Report from '../src/models/Report.js';
import Team from '../src/models/Team.js';
import { createLoginToken } from '../src/security/loginToken.js';
import { hashPassword } from '../src/security/password.js';

const TEST_DB = 'heimdall_test';

// Made-up secrets, so the tests never use the real ones.
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.ENCRYPTION_KEY = 'test-encryption-key';

export const PASSWORD = 'acme-password';
export const ACME = new mongoose.Types.ObjectId();
export const GLOBEX = new mongoose.Types.ObjectId(); // a second organization
export const loginAs = (organizationId) => `Bearer ${createLoginToken(organizationId)}`;

export async function connectTestDB() {
  await connectDB(TEST_DB);
  // The tests delete data, so stop at once if this is not the test database.
  assert.equal(mongoose.connection.name, TEST_DB);
  // Make sure the "unique" rules are in place, and old ones are gone.
  await Promise.all([Organization, Report, Team].map((model) => model.syncIndexes()));
}

// Start every test with two organizations, no reports, and two teams for Acme.
export async function resetTestDB() {
  assert.equal(mongoose.connection.name, TEST_DB);
  await Promise.all([Organization.deleteMany(), Report.deleteMany(), Team.deleteMany()]);

  const passwordHash = await hashPassword(PASSWORD);
  await Promise.all([
    Organization.create([
      { _id: ACME, name: 'Acme', slug: 'acme', adminEmail: 'admin@acme.com', passwordHash },
      { _id: GLOBEX, name: 'Globex', slug: 'globex', adminEmail: 'admin@globex.com', passwordHash },
    ]),
    Team.create([
      {
        organizationId: ACME,
        name: 'Backend',
        jiraLabel: 'team-backend',
        description: 'Payments',
        descriptionEmbeddings: [[0, 1]],
      },
      {
        organizationId: ACME,
        name: 'Mobile',
        jiraLabel: 'team-mobile',
        description: 'Phone app',
        descriptionEmbeddings: [[1, 0]],
      },
    ]),
  ]);
}

// Save a report directly, without going through the form. It belongs to Acme.
export function addReport(reference, changes = {}) {
  return Report.create({
    organizationId: ACME,
    reference,
    reporterType: 'end-user',
    title: 'Payment fails',
    description: 'I cannot pay',
    pageOrDevice: 'Checkout',
    environment: 'production',
    severity: 'needs-review',
    team: 'Backend',
    matchMethod: 'description',
    matchReason: 'Closest to "Payments" (0.90)',
    score: 0.9,
    embedding: [1, 0],
    ...changes,
  });
}
