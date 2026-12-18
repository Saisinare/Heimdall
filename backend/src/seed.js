import { connectDB, disconnectDB } from './config/db.js';
import { startingTeams } from './data/startingTeams.js';
import Counter from './models/Counter.js';
import Team from './models/Team.js';
import { embedDescription } from './services/embeddingService.js';

// $setOnInsert only writes when the item is new, so running this again
// never overwrites changes made by an admin.
async function seed() {
  for (const team of startingTeams) {
    await Team.updateOne({ name: team.name }, { $setOnInsert: team }, { upsert: true });
  }

  // Prepare the descriptions for comparing meanings. Teams already prepared are skipped.
  for (const team of await Team.find({ 'descriptionEmbeddings.0': { $exists: false } })) {
    team.descriptionEmbeddings = await embedDescription(team.description);
    await team.save();
  }

  // Start at 100 so the first report is REP-101.
  await Counter.updateOne(
    { _id: 'report' },
    { $setOnInsert: { lastNumber: 100 } },
    { upsert: true },
  );

  console.log(`Teams in the database: ${await Team.countDocuments()}`);
}

try {
  await connectDB();
  await seed();
} catch (error) {
  console.error('Could not add the starting data:', error.message);
  process.exitCode = 1;
} finally {
  await disconnectDB();
}
