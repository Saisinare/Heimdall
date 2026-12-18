// The teams added by seed.js. Admins can change them later in the app.
// Descriptions work best with one kind of problem in each sentence.
export const startingTeams = [
  {
    name: 'Frontend',
    jiraLabel: 'team-frontend',
    description:
      'The website layout looks wrong or things overlap. ' +
      'A button, link or menu does not respond to a click. ' +
      'Text is hard to read because of its colour, size or font. ' +
      'An image or icon is missing or blurry. ' +
      'A form field does not accept typing. ' +
      'The site looks different in Chrome, Safari or Firefox.',
    keywords: [
      { word: 'button', weight: 3 },
      { word: 'layout', weight: 3 },
      { word: 'css', weight: 3 },
      { word: 'browser', weight: 2 },
      { word: 'menu', weight: 2 },
      { word: 'font', weight: 2 },
      { word: 'image', weight: 2 },
      // Not "page": the form asks for a page, so it would match almost any bug.
    ],
  },
  {
    name: 'Backend',
    jiraLabel: 'team-backend',
    description:
      'A payment failed or a customer was charged the wrong amount. ' +
      'An order is missing or was not saved. ' +
      'A user cannot log in or reset their password. ' +
      'An email was not sent. ' +
      'Saved data is missing, wrong or out of date. ' +
      'The server returns an error. ' +
      'A request is slow or times out.',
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
      'The phone app crashes, closes or freezes. ' +
      'The app will not install or update. ' +
      'Push notifications do not arrive on the phone. ' +
      'The phone camera, microphone or location does not work in the app. ' +
      'The screen breaks when the phone is rotated. ' +
      'The app uses too much battery. ' +
      'The app does not work offline.',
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
