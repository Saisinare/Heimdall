// New bugs, used only to measure accuracy. They were written before the first
// measurement, and nothing was tuned to suit them. Keep it that way: if you change
// a description, common word or cut-off because of a bug in this list, the result is no
// longer a fair measure.
//
// "team" is where a person would send the bug.

export const testBugs = [
  // Backend
  { team: 'Backend', text: 'Refund still has not reached my bank account after two weeks' },
  { team: 'Backend', text: 'GET /orders returns 500 when the order id has a trailing space' },
  { team: 'Backend', text: 'My discount code was accepted but I paid full price' },
  { team: 'Backend', text: 'Invoice total does not match the items I bought' },
  { team: 'Backend', text: 'The reset link says it has expired even though I just asked for it' },
  { team: 'Backend', text: 'Two accounts were created with the same email address' },
  { team: 'Backend', text: 'Search takes almost a minute to show anything' },
  { team: 'Backend', text: 'Export to CSV is missing the last day of data' },
  { team: 'Backend', text: 'My subscription was cancelled but I am still being billed' },

  // Frontend
  { team: 'Frontend', text: 'The footer covers the last row of the table' },
  { team: 'Frontend', text: 'Save button stays grey after I fill in everything' },
  { team: 'Frontend', text: 'Product photos are stretched on wide screens' },
  { team: 'Frontend', text: 'Tooltip appears behind the dialog' },
  { team: 'Frontend', text: 'I cannot type in the phone number box' },
  { team: 'Frontend', text: 'Dark mode makes the links impossible to see' },
  { team: 'Frontend', text: 'Page looks broken in Firefox but fine in Chrome' },
  { team: 'Frontend', text: 'The calendar popup is cut off at the bottom of the window' },
  { team: 'Frontend', text: 'Clicking the arrow does not open the list' },

  // Mobile
  { team: 'Mobile', text: 'App crashes on launch on Android 14' },
  { team: 'Mobile', text: 'My phone gets hot and the charge drops quickly while using it' },
  { team: 'Mobile', text: 'No alerts arrive on my iPhone when a message comes in' },
  { team: 'Mobile', text: 'The update is stuck at 90 percent in the Play Store' },
  { team: 'Mobile', text: 'Scanning a barcode shows a black camera view' },
  { team: 'Mobile', text: 'Swiping back closes everything instead of going to the last screen' },
  { team: 'Mobile', text: 'It does not work on the plane without internet' },
  { team: 'Mobile', text: 'Keyboard hides the text box on my tablet' },

  // Too vague for anyone to choose a team
  { team: 'Needs Triage', text: 'It is broken again' },
  { team: 'Needs Triage', text: 'Can someone call me please' },
  { team: 'Needs Triage', text: 'I do not like the new version' },
  { team: 'Needs Triage', text: 'Something went wrong yesterday' },
];
