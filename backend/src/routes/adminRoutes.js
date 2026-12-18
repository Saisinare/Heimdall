import { Router } from 'express';
import {
  approveReport,
  getReport,
  listReports,
  markDuplicate,
  rejectReport,
  retryReport,
} from '../controllers/adminReportController.js';
import { listTeams, updateTeam } from '../controllers/adminTeamController.js';
import { adminAuth } from '../middleware/adminAuth.js';
import { limitPasswordGuesses } from '../middleware/rateLimit.js';

const router = Router();

// This comes first, so every route below needs the admin password.
router.use(limitPasswordGuesses, adminAuth);

router.get('/reports', listReports);
router.get('/reports/:reference', getReport);
router.post('/reports/:reference/approve', approveReport);
router.post('/reports/:reference/duplicate', markDuplicate);
router.post('/reports/:reference/reject', rejectReport);
router.post('/reports/:reference/retry', retryReport);

router.get('/teams', listTeams);
router.put('/teams/:id', updateTeam);

export default router;
