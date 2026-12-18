import mongoose from 'mongoose';

const keywordSchema = new mongoose.Schema(
  {
    word: { type: String, required: true, trim: true, lowercase: true },
    weight: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const teamSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  jiraLabel: { type: String, required: true },
  keywords: [keywordSchema],

  // Compared with the bug's meaning when the keywords do not settle the team.
  description: { type: String, required: true, trim: true },

  // One embedding (a list of numbers) for each sentence of the description.
  descriptionEmbeddings: { type: [[Number]], default: [] },
});

export default mongoose.model('Team', teamSchema);
