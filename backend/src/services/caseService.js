import Case from '../models/Case.js';
import User from '../models/User.js';
import AuditService from './auditService.js';
import { isValidStatusTransition } from '../utils/statusTransitions.js';
import ApiError from '../utils/ApiError.js';

/**
 * Case Service
 * Handles case business logic
 */

class CaseService {
  /**
   * Create a new case
   * @param {object} caseData - Case data
   * @param {string} userId - Manager ID
   * @returns {object} - Created case
   */
  static async createCase(caseData, userId) {
    const caseDoc = await Case.create({
      ...caseData,
      createdBy: userId,
      status: 'New',
    });

    return caseDoc.populate('createdBy', 'name email');
  }

  /**
   * Get all cases with filters and pagination
   * @param {object} query - Query parameters
   * @param {string} userId - Current user ID
   * @param {string} userRole - Current user role
   * @returns {object} - Cases and pagination info
   */
  static async getCases(query, userId, userRole) {
    const {
      search = '',
      status = '',
      agent = '',
      page = 1,
      limit = 10,
    } = query;

    // Build filter object
    const filter = {};

    // Add status filter
    if (status) {
      filter.status = status;
    }

    // Add search filter (search in clientName, subjectName, caseType)
    if (search) {
      filter.$or = [
        { clientName: { $regex: search, $options: 'i' } },
        { subjectName: { $regex: search, $options: 'i' } },
        { caseType: { $regex: search, $options: 'i' } },
      ];
    }

    // Add agent filter (manager only)
    if (agent && userRole === 'manager') {
      filter.assignedTo = agent;
    }

    // For agents, only show their assigned cases
    if (userRole === 'agent') {
      filter.assignedTo = userId;
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query
    const cases = await Case.find(filter)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Case.countDocuments(filter);
    const totalPages = Math.ceil(total / parseInt(limit));

    return {
      cases,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages,
      },
    };
  }

  /**
   * Get case by ID
   * @param {string} caseId - Case ID
   * @param {string} userId - Current user ID
   * @param {string} userRole - Current user role
   * @returns {object} - Case data
   */
  static async getCaseById(caseId, userId, userRole) {
    const caseDoc = await Case.findById(caseId)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    if (!caseDoc) {
      throw new ApiError(404, 'Case not found');
    }

    // Check authorization (agents can only view their assigned cases)
    if (userRole === 'agent' && caseDoc.assignedTo?._id.toString() !== userId) {
      throw new ApiError(403, 'You do not have access to this case');
    }

    return caseDoc;
  }

  /**
   * Assign case to an agent
   * @param {string} caseId - Case ID
   * @param {string} agentId - Agent ID
   * @param {string} userId - Manager ID
   * @returns {object} - Updated case and audit log
   */
  static async assignCase(caseId, agentId, userId) {
    // Get the case
    const caseDoc = await Case.findById(caseId);

    if (!caseDoc) {
      throw new ApiError(404, 'Case not found');
    }

    // Verify case is in "New" status
    if (caseDoc.status !== 'New') {
      throw new ApiError(400, 'Can only assign cases with New status');
    }

    // Verify agent exists and has "agent" role
    const agent = await User.findById(agentId);
    if (!agent) {
      throw new ApiError(404, 'Agent not found');
    }
    if (agent.role !== 'agent') {
      throw new ApiError(400, 'User must have agent role');
    }

    // Update case
    caseDoc.assignedTo = agentId;
    caseDoc.status = 'Assigned';
    await caseDoc.save();

    // Create audit log
    const auditLog = await AuditService.createAuditLog(
      caseId,
      userId,
      'New',
      'Assigned',
      `Case assigned to ${agent.name}`
    );

    // Populate references
    const updatedCase = await Case.findById(caseId)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    return { case: updatedCase, auditLog };
  }

  /**
   * Update case status
   * @param {string} caseId - Case ID
   * @param {string} newStatus - New status
   * @param {string} userId - User ID making the change
   * @param {string} userRole - User role
   * @returns {object} - Updated case and audit log
   */
  static async updateStatus(caseId, newStatus, userId, userRole) {
    // Get the case
    const caseDoc = await Case.findById(caseId);

    if (!caseDoc) {
      throw new ApiError(404, 'Case not found');
    }

    // Check authorization: agents can only update their own cases
    if (userRole === 'agent' && caseDoc.assignedTo?.toString() !== userId) {
      throw new ApiError(403, 'You do not have access to this case');
    }

    // Verify status transition is valid
    if (!isValidStatusTransition(caseDoc.status, newStatus, userRole)) {
      throw new ApiError(
        400,
        `Cannot transition from ${caseDoc.status} to ${newStatus}`
      );
    }

    // For submission, verify at least one document exists (can be done in controller)
    const fromStatus = caseDoc.status;

    // Update status
    caseDoc.status = newStatus;
    await caseDoc.save();

    // Create audit log
    const user = await User.findById(userId);
    const action = `Case status changed from ${fromStatus} to ${newStatus} by ${user.name}`;

    const auditLog = await AuditService.createAuditLog(
      caseId,
      userId,
      fromStatus,
      newStatus,
      action
    );

    // Populate references
    const updatedCase = await Case.findById(caseId)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    return { case: updatedCase, auditLog };
  }
}

export default CaseService;
