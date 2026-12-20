import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { setUpHosting } from './config/hosting.js';
import { openapi } from './docs/openapi.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import adminRoutes from './routes/adminRoutes.js';
import authRoutes from './routes/authRoutes.js';
import organizationRoutes from './routes/organizationRoutes.js';
import { embed } from './services/embeddingService.js';
import { jiraForOrganization } from './services/jiraForOrganization.js';
import { testJira } from './services/jiraService.js';

const app = express();

// Shared settings. Tests replace these, for example with a fake model.
app.locals.embed = embed;
app.locals.jiraFor = jiraForOrganization;
app.locals.testJira = testJira;
app.locals.reportLimit = 20; // reports one person can send every 15 minutes
app.locals.statusLimit = 30; // status checks one person can make every minute
app.locals.passwordLimit = 10; // wrong passwords allowed every 15 minutes
app.locals.signUpLimit = 10; // organizations one person can add every 15 minutes

setUpHosting(app);
app.use(express.json()); // lets us read JSON sent by the frontend

app.use('/api/auth', authRoutes);
app.use('/api/organizations', organizationRoutes);
app.use('/api/admin', adminRoutes);

// The host calls this to see if the backend is running. The address is the caller's own,
// as the limits see it, so a wrong TRUST_PROXY_HOPS is easy to spot.
app.get('/api/health', (req, res) => res.json({ status: 'ok', yourAddress: req.ip }));

// The API docs: a page to read and try the routes, and the same as a file.
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: 'Heimdall API' }));
app.get('/api/docs.json', (req, res) => res.json(openapi));

// These two must stay last.
app.use(notFound);
app.use(errorHandler);

export default app;
