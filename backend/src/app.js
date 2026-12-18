import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const app = express();

app.use(express.json()); // lets us read JSON sent by the frontend

// API routes will be added here.

// These two must stay last.
app.use(notFound);
app.use(errorHandler);

export default app;
