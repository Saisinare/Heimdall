// Describes every API route in the OpenAPI format. Swagger turns this into the page at
// /api/docs. When you add or change a route, change it here too: a test compares them.

const schema = (name) => ({ $ref: `#/components/schemas/${name}` });
const listOf = (name) => ({ type: 'array', items: schema(name) });
const json = (content) => ({ 'application/json': { schema: content } });

const body = (name, required = true) => ({ required, content: json(schema(name)) });
const reply = (description, content) => ({ description, content: json(content) });
const error = (description) => reply(description, schema('Error'));

const inPath = (name, description, example) => ({
  name,
  in: 'path',
  required: true,
  description,
  schema: { type: 'string' },
  example,
});
const slug = inPath('slug', 'The organization, as written in its report link', 'acme');
const reference = inPath('reference', 'The reference of the report', 'REP-101');
const teamId = inPath('id', 'The _id of the team', '665f1c2ab7e4d90012345678');

// Every admin route needs a login and can refuse it, so add both in one place.
const adminRoute = (route) => ({
  ...route,
  security: [{ loginToken: [] }],
  responses: { ...route.responses, 401: error('Not logged in, or the login is too old') },
});

const noReport = error('No report has this reference');
const alreadyReviewed = error('This report has already been reviewed');
const tooMany = (limit) => error(`Too many requests. The limit is ${limit}`);

const text = (example, more = {}) => ({ type: 'string', example, ...more });
const nullable = (example) => ({ type: ['string', 'null'], example });

const reviewStatus = text('awaiting-review', {
  enum: ['awaiting-review', 'approved', 'duplicate', 'rejected'],
});
const lastKnownStatus = text('Received', { description: 'The last status read from Jira' });
const reportCount = {
  type: 'integer',
  example: 1,
  description: 'This report and its duplicates together',
};

const schemas = {
  Error: {
    type: 'object',
    required: ['error'],
    properties: {
      error: {
        type: 'object',
        required: ['message'],
        properties: {
          message: text('Please check the highlighted fields'),
          fields: {
            type: 'object',
            description: 'Only for form errors: what is wrong with each field',
            additionalProperties: { type: 'string' },
            example: { title: 'This field is required' },
          },
        },
      },
    },
  },

  SignUp: {
    type: 'object',
    required: ['name', 'adminEmail', 'password'],
    properties: {
      name: text('Acme', { maxLength: 60 }),
      adminEmail: text('admin@acme.com', { format: 'email' }),
      password: text('a-long-password', { format: 'password', minLength: 8, maxLength: 200 }),
    },
  },
  LogIn: {
    type: 'object',
    required: ['adminEmail', 'password'],
    properties: {
      adminEmail: text('admin@acme.com', { format: 'email' }),
      password: text('a-long-password', { format: 'password' }),
    },
  },
  Login: {
    type: 'object',
    properties: {
      token: text('eyJhbGciOi...', { description: 'Lasts 8 hours' }),
      organization: {
        type: 'object',
        properties: { name: text('Acme'), slug: text('acme') },
      },
    },
  },

  NewReport: {
    type: 'object',
    required: ['reporterType', 'title', 'description', 'pageOrDevice'],
    description: 'A tester must fill in every field. For an end user, the last five are ignored.',
    properties: {
      reporterType: text('tester', { enum: ['end-user', 'tester'] }),
      title: text('Payment fails at checkout', { maxLength: 200 }),
      description: text('I press Pay and see an error', { maxLength: 5000 }),
      pageOrDevice: text('Checkout page', { maxLength: 200 }),
      stepsToReproduce: text('Add an item, then press Pay', { maxLength: 5000 }),
      expectedResult: text('The payment works', { maxLength: 2000 }),
      actualResult: text('A 500 error is shown', { maxLength: 2000 }),
      environment: text('production', { enum: ['staging', 'production'] }),
      severity: text('high', { enum: ['low', 'medium', 'high', 'critical'] }),
    },
  },
  Reference: { type: 'object', properties: { reference: text('REP-101') } },
  PublicStatus: {
    type: 'object',
    properties: {
      reference: text('REP-101'),
      status: text('In Progress', {
        enum: ['Received', 'Open', 'In Progress', 'Resolved', 'Closed'],
      }),
      upToDate: {
        type: 'boolean',
        example: true,
        description: 'false if Jira could not be reached, so this is the last known status',
      },
    },
  },

  Report: {
    type: 'object',
    properties: {
      reference: text('REP-101'),
      reporterType: text('end-user', { enum: ['end-user', 'tester'] }),
      title: text('Payment fails at checkout'),
      description: text('I press Pay and see an error'),
      pageOrDevice: text('Checkout page'),
      stepsToReproduce: text('Add an item, then press Pay', { description: 'Testers only' }),
      expectedResult: text('The payment works', { description: 'Testers only' }),
      actualResult: text('A 500 error is shown', { description: 'Testers only' }),
      environment: text('production', { enum: ['staging', 'production'] }),
      severity: text('needs-review', {
        enum: ['low', 'medium', 'high', 'critical', 'needs-review'],
      }),
      team: text('Backend', { description: 'The suggested or chosen team, or Needs Triage' }),
      matchMethod: text('description', { enum: ['description', 'words', 'none'] }),
      matchReason: text('Closest to "A payment failed" (0.71)'),
      score: { type: 'number', example: 0.71 },
      reviewStatus,
      duplicateOf: { ...nullable(null), description: 'The reference of the original report' },
      jiraStatus: text('pending', { enum: ['pending', 'created'] }),
      jiraKey: nullable(null),
      lastKnownStatus,
      lastError: { ...nullable(null), description: 'Why Jira did not make a ticket' },
      createdAt: text('2026-12-19T09:30:00.000Z', { format: 'date-time' }),
      jiraUrl: { ...nullable(null), description: 'Empty for tickets in the fake Jira' },
      reportCount,
    },
  },
  SimilarReport: {
    type: 'object',
    properties: {
      reference: text('REP-100'),
      title: text('Cannot pay by card'),
      team: text('Backend'),
      reviewStatus,
      lastKnownStatus,
      reportCount,
      similarity: { type: 'number', example: 0.82, description: 'From about 0 to 1 (the same)' },
    },
  },
  ReportWithSimilar: {
    allOf: [
      schema('Report'),
      { type: 'object', properties: { similarReports: listOf('SimilarReport') } },
    ],
  },
  Approve: {
    type: 'object',
    properties: {
      team: text('Backend', { description: 'Leave it out to keep the suggested team' }),
    },
  },
  MarkDuplicate: {
    type: 'object',
    required: ['originalReference'],
    properties: { originalReference: text('REP-100') },
  },

  Team: {
    type: 'object',
    properties: {
      _id: text('665f1c2ab7e4d90012345678'),
      name: text('Backend'),
      jiraLabel: text('team-backend'),
      description: text('A payment failed. A user cannot log in.'),
    },
  },
  NewTeam: {
    type: 'object',
    required: ['name', 'description'],
    properties: {
      name: text('Payments', { maxLength: 50 }),
      description: text('A payment failed. A refund is missing.', { maxLength: 5000 }),
    },
  },
  TeamDescription: {
    type: 'object',
    required: ['description'],
    properties: {
      description: text('A payment failed. A refund is missing.', { maxLength: 5000 }),
    },
  },
  DeletedTeam: { type: 'object', properties: { deleted: text('Payments') } },

  Settings: {
    type: 'object',
    properties: {
      name: text('Acme'),
      slug: text('acme'),
      jira: {
        type: 'object',
        description: 'The token is never sent back',
        properties: {
          baseUrl: text('https://yourname.atlassian.net'),
          email: text('admin@acme.com'),
          projectKey: text('KAN'),
          hasToken: { type: 'boolean', example: true },
        },
      },
    },
  },
  JiraSettings: {
    type: 'object',
    required: ['baseUrl', 'email', 'projectKey'],
    properties: {
      baseUrl: text('https://yourname.atlassian.net', { format: 'uri' }),
      email: text('admin@acme.com', { format: 'email' }),
      token: text('', {
        format: 'password',
        description: 'Your Jira API token. Leave it empty to keep the saved one',
      }),
      projectKey: text('KAN'),
    },
  },
};

const paths = {
  '/api/auth/signup': {
    post: {
      tags: ['Login'],
      summary: 'Add an organization and log in',
      requestBody: body('SignUp'),
      responses: {
        201: reply('Added, with three starting teams', schema('Login')),
        400: error('The form is not filled in correctly'),
        409: error('The name or email is already used'),
        429: tooMany('10 every 15 minutes'),
      },
    },
  },
  '/api/auth/login': {
    post: {
      tags: ['Login'],
      summary: 'Log in and get a token',
      requestBody: body('LogIn'),
      responses: {
        200: reply('Logged in', schema('Login')),
        401: error('Wrong email or password'),
        429: tooMany('10 wrong passwords every 15 minutes'),
      },
    },
  },

  '/api/organizations/{slug}': {
    get: {
      tags: ['Public'],
      summary: 'Get the name of an organization',
      parameters: [slug],
      responses: {
        200: reply('Found', { type: 'object', properties: { name: text('Acme') } }),
        404: error('No organization has this link'),
      },
    },
  },
  '/api/organizations/{slug}/reports': {
    post: {
      tags: ['Public'],
      summary: 'Send a bug report',
      description: 'Suggests a team and saves the report. Jira is not called until an admin approves.',
      parameters: [slug],
      requestBody: body('NewReport'),
      responses: {
        201: reply('Saved', schema('Reference')),
        400: error('The form is not filled in correctly'),
        404: error('No organization has this link'),
        429: tooMany('20 every 15 minutes'),
      },
    },
  },
  '/api/organizations/{slug}/reports/{reference}/status': {
    get: {
      tags: ['Public'],
      summary: 'Check the status of a report',
      description: 'Never includes the Jira key, the Jira link or an internal error.',
      parameters: [slug, reference],
      responses: {
        200: reply('Found', schema('PublicStatus')),
        404: error('No such organization or report'),
        429: tooMany('30 every minute'),
      },
    },
  },

  '/api/admin/reports': {
    get: adminRoute({
      tags: ['Admin: reports'],
      summary: 'List all reports, newest first',
      responses: { 200: reply('The reports', listOf('Report')) },
    }),
  },
  '/api/admin/reports/{reference}': {
    get: adminRoute({
      tags: ['Admin: reports'],
      summary: 'Get one report, with similar earlier reports',
      parameters: [reference],
      responses: { 200: reply('Found', schema('ReportWithSimilar')), 404: noReport },
    }),
  },
  '/api/admin/reports/{reference}/approve': {
    post: adminRoute({
      tags: ['Admin: reports'],
      summary: 'Approve a report and create its Jira ticket',
      description:
        'If Jira fails, the reply is still 200: jiraStatus stays "pending" and lastError says why.',
      parameters: [reference],
      requestBody: body('Approve', false),
      responses: {
        200: reply('Approved', schema('Report')),
        400: error('The team does not exist'),
        404: noReport,
        409: alreadyReviewed,
      },
    }),
  },
  '/api/admin/reports/{reference}/duplicate': {
    post: adminRoute({
      tags: ['Admin: reports'],
      summary: 'Link a report to an earlier one',
      description: 'No second ticket is made. The reporter sees the status of the original.',
      parameters: [reference],
      requestBody: body('MarkDuplicate'),
      responses: {
        200: reply('Linked', schema('Report')),
        400: error('The original is missing, is this report, or cannot be used'),
        404: noReport,
        409: alreadyReviewed,
      },
    }),
  },
  '/api/admin/reports/{reference}/reject': {
    post: adminRoute({
      tags: ['Admin: reports'],
      summary: 'Reject a report, with no ticket',
      parameters: [reference],
      responses: {
        200: reply('Rejected', schema('Report')),
        404: noReport,
        409: alreadyReviewed,
      },
    }),
  },
  '/api/admin/reports/{reference}/retry': {
    post: adminRoute({
      tags: ['Admin: reports'],
      summary: 'Try to create the Jira ticket again',
      description: 'Does nothing if the report already has a ticket.',
      parameters: [reference],
      responses: {
        200: reply('Tried again', schema('Report')),
        404: noReport,
        409: error('The report is not approved'),
      },
    }),
  },

  '/api/admin/teams': {
    get: adminRoute({
      tags: ['Admin: teams'],
      summary: 'List the teams, by name',
      responses: { 200: reply('The teams', listOf('Team')) },
    }),
    post: adminRoute({
      tags: ['Admin: teams'],
      summary: 'Add a team',
      requestBody: body('NewTeam'),
      responses: {
        201: reply('Added', schema('Team')),
        400: error('The form is not filled in correctly, or the name is already used'),
      },
    }),
  },
  '/api/admin/teams/{id}': {
    put: adminRoute({
      tags: ['Admin: teams'],
      summary: 'Change the description of a team',
      parameters: [teamId],
      requestBody: body('TeamDescription'),
      responses: {
        200: reply('Changed', schema('Team')),
        400: error('The description is empty or too long'),
        404: error('This team does not exist'),
      },
    }),
    delete: adminRoute({
      tags: ['Admin: teams'],
      summary: 'Delete a team',
      parameters: [teamId],
      responses: {
        200: reply('Deleted', schema('DeletedTeam')),
        404: error('This team does not exist'),
        409: error('The team still has unfinished reports'),
      },
    }),
  },

  '/api/admin/settings': {
    get: adminRoute({
      tags: ['Admin: settings'],
      summary: 'Get the organization and its Jira settings',
      responses: { 200: reply('The settings', schema('Settings')) },
    }),
  },
  '/api/admin/settings/jira': {
    put: adminRoute({
      tags: ['Admin: settings'],
      summary: 'Test the Jira settings and save them',
      description: 'They are saved only if Jira accepts them. The token is stored encrypted.',
      requestBody: body('JiraSettings'),
      responses: {
        200: reply('Connected and saved', schema('Settings')),
        400: error('A setting is not valid, or Jira refused it'),
      },
    }),
  },
};

export const openapi = {
  openapi: '3.1.0',
  info: {
    title: 'Heimdall API',
    version: '1.0.0',
    description: `Sends bug reports to the right team, and creates Jira tickets after an admin approves.

**"Try it out" makes real calls.** Approving a report creates a real Jira ticket if the organization has connected Jira.

**To use the admin routes:**
1. Run **Log in** below and copy the \`token\` from the reply.
2. Press **Authorize**, paste the token and confirm.`,
  },
  tags: [
    { name: 'Login', description: 'Add an organization, or log in' },
    { name: 'Public', description: 'For people who report bugs. No login needed' },
    { name: 'Admin: reports', description: 'Review reports and create tickets' },
    { name: 'Admin: teams', description: 'The teams that bugs are matched with' },
    { name: 'Admin: settings', description: 'The report link and the Jira connection' },
  ],
  components: {
    securitySchemes: { loginToken: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas,
  },
  paths,
};
