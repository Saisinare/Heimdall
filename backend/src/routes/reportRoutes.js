import { Router } from 'express';
import { submitReport } from '../controllers/reportController.js';
import { limitReports } from '../middleware/rateLimit.js';
import { validateReport } from '../middleware/validateReport.js';

// Public routes. Anyone can call these.
const router = Router();

router.post('/', limitReports, validateReport, submitReport);

export default router;
