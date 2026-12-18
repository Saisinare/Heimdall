import { Router } from 'express';
import {
  approveReport,
  getReport,
  listReports,
  markDuplicate,
  rejectReport,
  retryReport,
} from '../controllers/adminReportController.js';
import {
  createTeam,
  deleteTeam,
  listTeams,
  updateTeam,
} from '../controllers/adminTeamController.js';
import { getSettings, updateJira } from '../controllers/settingsController.js';
import { adminAuth } from '../middleware/adminAuth.js';

const router = Router();

// This comes first, so every route below needs a login.
router.use(adminAuth);

router.get('/reports', listReports);
router.get('/reports/:reference', getReport);
router.post('/reports/:reference/approve', approveReport);
router.post('/reports/:reference/duplicate', markDuplicate);
router.post('/reports/:reference/reject', rejectReport);
router.post('/reports/:reference/retry', retryReport);

router.get('/teams', listTeams);
router.post('/teams', createTeam);
router.put('/teams/:id', updateTeam);
router.delete('/teams/:id', deleteTeam);

router.get('/settings', getSettings);
router.put('/settings/jira', updateJira);

export default router;
