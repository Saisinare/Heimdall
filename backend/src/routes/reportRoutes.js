import { Router } from 'express';
import { getReportStatus, submitReport } from '../controllers/reportController.js';
import { limitReports, limitStatusChecks } from '../middleware/rateLimit.js';
import { validateReport } from '../middleware/validateReport.js';

// Public routes. Anyone can call these.
const router = Router();

router.post('/', limitReports, validateReport, submitReport);
router.get('/:reference/status', limitStatusChecks, getReportStatus);

export default router;
