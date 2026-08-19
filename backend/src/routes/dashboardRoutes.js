import express from 'express';
import { getStats } from '../controllers/dashboardController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// All dashboard routes require authentication
router.use(authMiddleware);

/**
 * GET /api/dashboard/stats
 * Get dashboard statistics
 * Returns stats based on user role (managers see all, agents see only their cases)
 */
router.get('/stats', getStats);

export default router;
