import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import adminRoutes from './routes/adminRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import { chooseJira } from './services/chooseJira.js';
import { embed } from './services/embeddingService.js';

const app = express();

// Shared settings. Tests replace these, for example with a fake model.
app.locals.embed = embed;
app.locals.jira = chooseJira(process.env.JIRA_MODE || 'demo');
app.locals.reportLimit = 20; // reports one person can send every 15 minutes
app.locals.statusLimit = 30; // status checks one person can make every minute
app.locals.passwordLimit = 10; // wrong admin passwords allowed every 15 minutes

app.use(express.json()); // lets us read JSON sent by the frontend

app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);

// These two must stay last.
app.use(notFound);
app.use(errorHandler);

export default app;
