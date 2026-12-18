import { Router } from 'express';
import { getReportStatus, submitReport } from '../controllers/reportController.js';
import { findOrganization } from '../middleware/findOrganization.js';
import { limitReports, limitStatusChecks } from '../middleware/rateLimit.js';
import { validateReport } from '../middleware/validateReport.js';

// Public routes. Anyone with an organization's link can call these.
const router = Router();

router.get('/:slug', findOrganization, (req, res) => res.json({ name: req.organization.name }));
router.post('/:slug/reports', limitReports, findOrganization, validateReport, submitReport);
router.get(
  '/:slug/reports/:reference/status',
  limitStatusChecks,
  findOrganization,
  getReportStatus,
);

export default router;
