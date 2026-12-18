// Sample bugs used to choose the cut-offs in src/config/matching.js.
// Do not use these to report accuracy: the cut-offs were chosen to suit them.

export const tuningBugs = [
  { team: 'Backend', text: 'I was charged but my order never went through' },
  { team: 'Backend', text: 'My account says the password is wrong but I just reset it' },
  { team: 'Backend', text: 'The confirmation email never arrived' },
  { team: 'Backend', text: 'My saved addresses have disappeared' },
  { team: 'Frontend', text: 'The text overlaps the logo in Safari' },
  { team: 'Frontend', text: 'Nothing happens when I click Submit' },
  { team: 'Frontend', text: 'White writing on a white background, I cannot read it' },
  { team: 'Frontend', text: 'The dropdown is hidden behind the banner' },
  { team: 'Mobile', text: 'It closes by itself when I open the camera on my Samsung' },
  { team: 'Mobile', text: 'I stopped getting push alerts after the last update' },
  { team: 'Mobile', text: 'Turning my handset sideways freezes the screen' },
  { team: 'Mobile', text: 'It drains my battery overnight' },
  { team: 'Needs Triage', text: 'It does not work' },
  { team: 'Needs Triage', text: 'Please help, something is wrong' },
  { team: 'Needs Triage', text: 'What time do you open on Sunday?' },
];

// Pairs of reports, used to choose when two reports count as similar.
export const tuningPairs = [
  { same: true, a: 'Payment fails at checkout', b: 'I was charged but my order never went through' },
  { same: true, a: 'Payment fails at checkout', b: 'Checkout shows an error after I pay' },
  { same: true, a: 'Login button does nothing', b: 'I cannot sign in, clicking the button has no effect' },
  { same: true, a: 'App crashes when opening the camera', b: 'It closes by itself when I take a photo' },
  { same: true, a: 'Confirmation email never arrives', b: 'I did not get an email after ordering' },
  { same: false, a: 'Payment fails at checkout', b: 'App logo looks blurry' },
  { same: false, a: 'Login button does nothing', b: 'The menu overlaps the logo' },
  { same: false, a: 'App crashes when opening the camera', b: 'Battery drains overnight' },
  { same: false, a: 'Confirmation email never arrives', b: 'Search results are slow' },
  { same: false, a: 'Login fails on Android', b: 'Login fails on iOS' },
];
