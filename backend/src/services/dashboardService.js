import Case from '../models/Case.js';
import ApiError from '../utils/ApiError.js';

/**
 * Dashboard Service
 * Handles statistics and dashboard data
 */

class DashboardService {
  /**
   * Get dashboard statistics
   * @param {string} userId - User ID
   * @param {string} userRole - User role
   * @returns {object} - Dashboard statistics
   */
  static async getStats(userId, userRole) {
    try {
      let filter = {};

      // For agents, only count their assigned cases
      if (userRole === 'agent') {
        filter.assignedTo = userId;
      }

      // Get total cases
      const totalCases = await Case.countDocuments(filter);

      // Get cases by status
      const statsByStatus = await Case.aggregate([
        { $match: filter },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]);

      // Format status breakdown
      const statusBreakdown = {
        new: 0,
        assigned: 0,
        inProgress: 0,
        submitted: 0,
        cleared: 0,
        discrepant: 0,
      };

      statsByStatus.forEach((item) => {
        const key = item._id.toLowerCase().replace(/\s+/g, '') === 'inprogress'
          ? 'inProgress'
          : item._id.toLowerCase().replace(/\s+/g, '');
        if (statusBreakdown.hasOwnProperty(key)) {
          statusBreakdown[key] = item.count;
        }
      });

      // Get overdue cases (due date in past)
      const now = new Date();
      const overdueCases = await Case.countDocuments({
        ...filter,
        dueDate: { $lt: now },
        status: { $nin: ['Cleared', 'Discrepant'] },
      });

      // Get cases due in next 7 days
      const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      const dueSoon = await Case.countDocuments({
        ...filter,
        dueDate: { $gte: now, $lte: nextWeek },
        status: { $nin: ['Cleared', 'Discrepant'] },
      });

      // Get case types breakdown (for managers only)
      let typeBreakdown = {};
      if (userRole === 'manager') {
        const typeStats = await Case.aggregate([
          { $match: filter },
          {
            $group: {
              _id: '$caseType',
              count: { $sum: 1 },
            },
          },
        ]);

        typeStats.forEach((item) => {
          typeBreakdown[item._id] = item.count;
        });
      }

      return {
        totalCases,
        statusBreakdown,
        overdueCases,
        dueSoon,
        typeBreakdown,
      };
    } catch (error) {
      throw new ApiError(500, 'Failed to fetch dashboard statistics');
    }
  }
}

export default DashboardService;
