import CaseService from '../services/caseService.js';
import AuditService from '../services/auditService.js';
import Document from '../models/Document.js';
import {
  validateCaseCreation,
  validateStatusUpdate,
  validateCaseAssignment,
} from '../validators/caseValidator.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Case Controller
 * Handles all case-related endpoints
 */

/**
 * POST /api/cases
 * Create a new case (Manager only)
 */
const createCase = asyncHandler(async (req, res) => {
  // Validate input
  const validation = validateCaseCreation(req.body);
  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: validation.errors,
    });
  }

  // Create case
  const caseDoc = await CaseService.createCase(req.body, req.user.id);

  res.status(201).json({
    success: true,
    message: 'Case created successfully',
    data: { case: caseDoc },
  });
});

/**
 * GET /api/cases
 * Get all cases with filters and pagination
 */
const getCases = asyncHandler(async (req, res) => {
  const result = await CaseService.getCases(req.query, req.user.id, req.user.role);

  res.status(200).json({
    success: true,
    message: 'Cases retrieved successfully',
    data: result,
  });
});

/**
 * GET /api/cases/:id
 * Get case by ID
 */
const getCaseById = asyncHandler(async (req, res) => {
  const caseDoc = await CaseService.getCaseById(
    req.params.id,
    req.user.id,
    req.user.role
  );

  res.status(200).json({
    success: true,
    message: 'Case retrieved successfully',
    data: { case: caseDoc },
  });
});

/**
 * PATCH /api/cases/:id/status
 * Update case status
 */
const updateStatus = asyncHandler(async (req, res) => {
  // Validate input
  const validation = validateStatusUpdate(req.body);
  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: validation.errors,
    });
  }

  // Get case to check current status
  const caseDoc = await CaseService.getCaseById(
    req.params.id,
    req.user.id,
    req.user.role
  );

  // If transitioning to "Submitted", check for documents
  if (req.body.status === 'Submitted' && caseDoc.status === 'In Progress') {
    const documentCount = await Document.countDocuments({ caseId: req.params.id });
    if (documentCount === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload at least one supporting document before submitting the case',
      });
    }
  }

  // Update status
  const result = await CaseService.updateStatus(
    req.params.id,
    req.body.status,
    req.user.id,
    req.user.role
  );

  res.status(200).json({
    success: true,
    message: 'Case status updated successfully',
    data: result,
  });
});

/**
 * PATCH /api/cases/:id/assign
 * Assign case to an agent (Manager only)
 */
const assignCase = asyncHandler(async (req, res) => {
  // Validate input
  const validation = validateCaseAssignment(req.body);
  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: validation.errors,
    });
  }

  // Assign case
  const result = await CaseService.assignCase(req.params.id, req.body.agentId, req.user.id);

  res.status(200).json({
    success: true,
    message: 'Case assigned successfully',
    data: result,
  });
});

/**
 * GET /api/cases/:id/audit-logs
 * Get audit logs for a case
 */
const getAuditLogs = asyncHandler(async (req, res) => {
  // Verify user has access to the case
  await CaseService.getCaseById(req.params.id, req.user.id, req.user.role);

  // Get audit logs
  const auditLogs = await AuditService.getAuditLogs(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Audit logs retrieved successfully',
    data: { auditLogs },
  });
});

export { createCase, getCases, getCaseById, updateStatus, assignCase, getAuditLogs };
