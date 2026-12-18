import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkReport } from '../src/middleware/validateReport.js';

const endUser = {
  reporterType: 'end-user',
  title: 'Payment fails',
  description: 'I cannot pay',
  pageOrDevice: 'Checkout',
};

const tester = {
  ...endUser,
  reporterType: 'tester',
  stepsToReproduce: 'Click Pay',
  expectedResult: 'The order is placed',
  actualResult: 'An error is shown',
  environment: 'staging',
  severity: 'high',
};

test('accepts an end user report and fills in the hidden fields', () => {
  const { report, errors } = checkReport(endUser);

  assert.deepEqual(errors, {});
  assert.equal(report.environment, 'production');
  assert.equal(report.severity, 'needs-review');
});

test('accepts a complete tester report', () => {
  const { report, errors } = checkReport(tester);

  assert.deepEqual(errors, {});
  assert.deepEqual(report, tester);
});

test('end users must fill in the title, description and page or device', () => {
  const { errors } = checkReport({ reporterType: 'end-user' });

  assert.deepEqual(Object.keys(errors), ['title', 'description', 'pageOrDevice']);
});

test('testers must also fill in the technical fields', () => {
  const { errors } = checkReport({ ...endUser, reporterType: 'tester' });

  assert.deepEqual(Object.keys(errors), [
    'stepsToReproduce',
    'expectedResult',
    'actualResult',
    'environment',
    'severity',
  ]);
});

test('testers cannot choose an unknown environment or severity', () => {
  const { errors } = checkReport({ ...tester, environment: 'moon', severity: 'needs-review' });

  assert.deepEqual(Object.keys(errors), ['environment', 'severity']);
});

test('ignores technical fields sent by an end user', () => {
  const { report } = checkReport({ ...tester, reporterType: 'end-user' });

  assert.equal(report.severity, 'needs-review');
  assert.equal(report.environment, 'production');
  assert.equal(report.stepsToReproduce, undefined);
});

test('ignores fields that are not on the form', () => {
  const { report } = checkReport({ ...endUser, jiraKey: 'HEIM-1', reviewStatus: 'approved' });

  assert.equal(report.jiraKey, undefined);
  assert.equal(report.reviewStatus, undefined);
});

test('rejects blank text, text that is too long, and values that are not text', () => {
  const { errors } = checkReport({
    ...endUser,
    title: 'x'.repeat(201),
    description: '   ',
    pageOrDevice: { $gt: '' },
  });

  assert.deepEqual(Object.keys(errors), ['title', 'description', 'pageOrDevice']);
});

test('rejects a missing form and an unknown reporter type', () => {
  assert.ok(checkReport(undefined).errors.reporterType);
  assert.ok(checkReport({ ...endUser, reporterType: 'admin' }).errors.reporterType);
});
