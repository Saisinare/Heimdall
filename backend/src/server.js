import app from './app.js';
import { connectDB } from './config/db.js';
import { embed } from './services/embeddingService.js';

const port = process.env.PORT || 5000;

// Logins and Jira tokens are not safe without these, so do not start.
for (const name of ['JWT_SECRET', 'ENCRYPTION_KEY']) {
  if (!process.env[name]) {
    console.error(`Could not start the backend: ${name} is missing in .env`);
    process.exit(1);
  }
}

// Connect to the database first, so the app never accepts a report it cannot save.
try {
  await connectDB();
  app.listen(port, (error) => {
    if (error) throw error; // for example, the port is already in use
    console.log(`Backend running on http://localhost:${port}`);
  });
} catch (error) {
  console.error('Could not start the backend:', error.message);
  process.exit(1);
}

// Load the model now, so the first person to report a bug does not wait for it.
embed('warm up')
  .then(() => console.log('Semantic model ready'))
  .catch((error) => console.error('Could not load the semantic model:', error.message));
