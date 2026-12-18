import mongoose from 'mongoose';

// One company using Heimdall. It has one admin, so the login is kept here too.
const organizationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true }, // used in its link, for example "acme"
  adminEmail: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },

  // The last report number used. Each organization starts with REP-101.
  lastReportNumber: { type: Number, default: 100 },

  // Empty until the admin connects Jira. Until then the fake Jira is used.
  jira: {
    baseUrl: String,
    email: String,
    encryptedToken: String,
    projectKey: String,
  },
});

export default mongoose.model('Organization', organizationSchema);
