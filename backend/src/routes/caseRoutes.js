import express from 'express';
import {
  createCase,
  getCases,
  getCaseById,
  updateStatus,
  assignCase,
  getAuditLogs,
} from '../controllers/caseController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = express.Router();

// All case routes require authentication
router.use(authMiddleware);

/**
 * GET /api/cases
 * Get all cases (with filters and pagination)
 * Managers see all cases, Agents see only their assigned cases
 */
router.get('/', getCases);

/**
 * POST /api/cases
 * Create a new case (Manager only)
 */
router.post('/', roleMiddleware('manager'), createCase);

/**
 * GET /api/cases/:id
 * Get case details
 */
router.get('/:id', getCaseById);

/**
 * PATCH /api/cases/:id/status
 * Update case status
 * Managers can: New→Assigned, Submitted→Cleared, Submitted→Discrepant
 * Agents can: Assigned→In Progress, In Progress→Submitted
 */
router.patch('/:id/status', updateStatus);

/**
 * PATCH /api/cases/:id/assign
 * Assign case to an agent (Manager only)
 * Can only assign cases in "New" status
 */
router.patch('/:id/assign', roleMiddleware('manager'), assignCase);

/**
 * GET /api/cases/:id/audit-logs
 * Get audit logs for a case
 */
router.get('/:id/audit-logs', getAuditLogs);

export default router;
