import { connectDB, disconnectDB } from './config/db.js';
import Counter from './models/Counter.js';
import Team from './models/Team.js';

const teams = [
  {
    name: 'Frontend',
    jiraLabel: 'team-frontend',
    description:
      'Builds the website that people see in their browser. Handles page layout, buttons, ' +
      'forms, menus, colours, fonts, images and text. Fixes things that look wrong, overlap, ' +
      'do not respond to a click, or behave differently in Chrome, Safari or Firefox.',
    keywords: [
      { word: 'button', weight: 3 },
      { word: 'layout', weight: 3 },
      { word: 'css', weight: 3 },
      { word: 'browser', weight: 2 },
      { word: 'menu', weight: 2 },
      { word: 'font', weight: 2 },
      { word: 'image', weight: 2 },
      { word: 'page', weight: 1 },
    ],
  },
  {
    name: 'Backend',
    jiraLabel: 'team-backend',
    description:
      'Runs the server, the database and the API. Handles payments, orders, accounts, login ' +
      'checks, emails and saved data. Fixes server errors, failed or double charges, missing ' +
      'or wrong data, slow responses and requests that time out.',
    keywords: [
      { word: 'payment', weight: 3 },
      { word: '500', weight: 3 },
      { word: 'api', weight: 3 },
      { word: 'database', weight: 3 },
      { word: 'server', weight: 3 },
      { word: 'timeout', weight: 2 },
      { word: 'login', weight: 2 },
      { word: 'data', weight: 1 },
    ],
  },
  {
    name: 'Mobile',
    jiraLabel: 'team-mobile',
    description:
      'Builds the Android and iPhone apps. Handles installing and updating the app, push ' +
      'notifications, touch gestures, the phone camera, screen rotation and offline use. Fixes ' +
      'app crashes, freezes, battery drain and problems on a particular phone or tablet.',
    keywords: [
      { word: 'android', weight: 3 },
      { word: 'ios', weight: 3 },
      { word: 'iphone', weight: 3 },
      { word: 'app', weight: 2 },
      { word: 'crash', weight: 2 },
      { word: 'notification', weight: 2 },
      { word: 'phone', weight: 2 },
      { word: 'tablet', weight: 2 },
    ],
  },
];

// $setOnInsert only writes when the item is new, so running this again
// never overwrites changes made by an admin.
async function seed() {
  for (const team of teams) {
    await Team.updateOne({ name: team.name }, { $setOnInsert: team }, { upsert: true });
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
