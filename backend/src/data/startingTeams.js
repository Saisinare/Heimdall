// Every new organization starts with a copy of these. Admins can change them in the app.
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
  },
];
