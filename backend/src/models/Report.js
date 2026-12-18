import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  organizationId: { type: mongoose.ObjectId, ref: 'Organization', required: true },
  reference: { type: String, required: true }, // for example REP-101

  // What the user filled in
  reporterType: { type: String, enum: ['end-user', 'tester'], required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  pageOrDevice: { type: String, required: true, trim: true },
  stepsToReproduce: { type: String, trim: true },
  expectedResult: { type: String, trim: true },
  actualResult: { type: String, trim: true },
  environment: { type: String, enum: ['staging', 'production'], required: true },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical', 'needs-review'],
    required: true,
  },

  // How the team was chosen
  team: { type: String, default: 'Needs Triage' },
  matchMethod: { type: String, enum: ['description', 'words', 'none'], default: 'none' },
  matchReason: { type: String, default: '' },
  score: { type: Number, default: 0 },
  embedding: { type: [Number], default: [] }, // the bug's meaning as numbers

  // What the admin decided
  reviewStatus: {
    type: String,
    enum: ['awaiting-review', 'approved', 'duplicate', 'rejected'],
    default: 'awaiting-review',
  },
  duplicateOf: { type: String, default: null }, // reference of the original report

  // The Jira ticket
  jiraStatus: { type: String, enum: ['pending', 'created'], default: 'pending' },
  jiraKey: { type: String, default: null },
  jiraAttemptAt: { type: Date, default: null }, // stops a double click making two tickets
  lastKnownStatus: { type: String, default: 'Received' }, // shown if Jira is down
  lastError: { type: String, default: null },

  createdAt: { type: Date, default: Date.now },
});

// Every organization has its own REP-101.
reportSchema.index({ organizationId: 1, reference: 1 }, { unique: true });

export default mongoose.model('Report', reportSchema);
