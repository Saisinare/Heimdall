import mongoose from 'mongoose';

const teamSchema = new mongoose.Schema({
  organizationId: { type: mongoose.ObjectId, ref: 'Organization', required: true },
  name: { type: String, required: true, trim: true },
  jiraLabel: { type: String, required: true }, // made from the name, for example "team-backend"

  // Compared with each bug to choose a team.
  description: { type: String, required: true, trim: true },

  // One embedding (a list of numbers) for each sentence of the description.
  descriptionEmbeddings: { type: [[Number]], default: [] },
});

// Two organizations can both have a Backend team, but one cannot have it twice.
teamSchema.index({ organizationId: 1, jiraLabel: 1 }, { unique: true });

export default mongoose.model('Team', teamSchema);
