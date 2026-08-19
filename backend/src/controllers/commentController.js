import CommentService from '../services/commentService.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Comment Controller
 * Handles all comment-related endpoints
 */

/**
 * POST /api/comments
 * Create a comment on a case
 */
const createComment = asyncHandler(async (req, res) => {
  const { caseId, message } = req.body;

  // Validate input
  const errors = [];

  if (!caseId) {
    errors.push({
      field: 'caseId',
      message: 'Case ID is required',
    });
  }

  if (!message || message.trim() === '') {
    errors.push({
      field: 'message',
      message: 'Message is required',
    });
  } else if (message.trim().length < 1) {
    errors.push({
      field: 'message',
      message: 'Message cannot be empty',
    });
  } else if (message.length > 1000) {
    errors.push({
      field: 'message',
      message: 'Message cannot exceed 1000 characters',
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  // Create comment
  const comment = await CommentService.createComment(caseId, message, req.user.id);

  res.status(201).json({
    success: true,
    message: 'Comment created successfully',
    data: { comment },
  });
});

/**
 * GET /api/comments
 * Get comments for a case
 */
const getComments = asyncHandler(async (req, res) => {
  const { caseId } = req.query;

  // Validate caseId
  if (!caseId) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: [{ field: 'caseId', message: 'Case ID is required' }],
    });
  }

  // Get comments
  const result = await CommentService.getComments(
    caseId,
    req.query,
    req.user.id,
    req.user.role
  );

  res.status(200).json({
    success: true,
    message: 'Comments retrieved successfully',
    data: result,
  });
});

/**
 * DELETE /api/comments/:id
 * Delete a comment
 */
const deleteComment = asyncHandler(async (req, res) => {
  const comment = await CommentService.deleteComment(req.params.id, req.user.id);

  res.status(200).json({
    success: true,
    message: 'Comment deleted successfully',
    data: { comment },
  });
});

export { createComment, getComments, deleteComment };
