import AuditLog from '../models/AuditLog.js';
import ApiError from '../utils/ApiError.js';

/**
 * Audit Service
 * Handles creation and retrieval of audit logs
 */

class AuditService {
  /**
   * Create audit log for status change
   * @param {string} caseId - Case ID
   * @param {string} userId - User ID who made the change
   * @param {string} fromStatus - Previous status
   * @param {string} toStatus - New status
   * @param {string} action - Action description
   * @returns {object} - Created audit log
   */
  static async createAuditLog(caseId, userId, fromStatus, toStatus, action) {
    try {
      const auditLog = await AuditLog.create({
        caseId,
        changedBy: userId,
        fromStatus,
        toStatus,
        action,
      });

      return auditLog;
    } catch (error) {
      throw new ApiError(500, 'Failed to create audit log');
    }
  }

  /**
   * Get audit logs for a case
   * @param {string} caseId - Case ID
   * @returns {array} - Array of audit logs
   */
  static async getAuditLogs(caseId) {
    try {
      const auditLogs = await AuditLog.find({ caseId })
        .populate('changedBy', 'name email')
        .sort({ createdAt: 1 });

      return auditLogs;
    } catch (error) {
      throw new ApiError(500, 'Failed to fetch audit logs');
    }
  }
}

export default AuditService;
