import app from './app.js';
import { connectDB } from './config/db.js';

const port = process.env.PORT || 5000;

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
