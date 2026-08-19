import DashboardService from '../services/dashboardService.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Dashboard Controller
 * Handles dashboard statistics
 */

/**
 * GET /api/dashboard/stats
 * Get dashboard statistics
 */
const getStats = asyncHandler(async (req, res) => {
  const stats = await DashboardService.getStats(req.user.id, req.user.role);

  res.status(200).json({
    success: true,
    message: 'Dashboard statistics retrieved successfully',
    data: { stats },
  });
});

export { getStats };
