const ENVIRONMENTS = ['staging', 'production'];
const SEVERITIES = ['low', 'medium', 'high', 'critical'];

// The longest text allowed in each field.
const EVERYONE_FIELDS = { title: 200, description: 5000, pageOrDevice: 200 };
const TESTER_FIELDS = { stepsToReproduce: 5000, expectedResult: 2000, actualResult: 2000 };

// Check the form again on the server, because someone can call the API without it.
// Only known fields are copied, so nobody can set things like the team or Jira key.
export function checkReport(body) {
  const input = body ?? {};
  const report = {};
  const errors = {};

  function readText(field, maxLength) {
    const value = typeof input[field] === 'string' ? input[field].trim() : '';
    if (value === '') errors[field] = 'This field is required';
    else if (value.length > maxLength) errors[field] = `Use ${maxLength} characters or fewer`;
    else report[field] = value;
  }

  function readChoice(field, choices) {
    if (choices.includes(input[field])) report[field] = input[field];
    else errors[field] = `Choose one of: ${choices.join(', ')}`;
  }

  readChoice('reporterType', ['end-user', 'tester']);
  for (const [field, max] of Object.entries(EVERYONE_FIELDS)) readText(field, max);

  if (input.reporterType === 'tester') {
    for (const [field, max] of Object.entries(TESTER_FIELDS)) readText(field, max);
    readChoice('environment', ENVIRONMENTS);
    readChoice('severity', SEVERITIES);
  } else {
    // End users do not see these fields, so anything sent for them is ignored.
    report.environment = 'production';
    report.severity = 'needs-review';
  }

  return { report, errors };
}

export function validateReport(req, res, next) {
  const { report, errors } = checkReport(req.body);

  if (Object.keys(errors).length > 0) {
    const error = new Error('Please check the highlighted fields');
    error.status = 400;
    error.fields = errors;
    return next(error);
  }

  req.report = report; // the clean version, used by the controller
  next();
}
