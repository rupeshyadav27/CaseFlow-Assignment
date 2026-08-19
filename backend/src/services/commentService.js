import Comment from '../models/Comment.js';
import Case from '../models/Case.js';
import ApiError from '../utils/ApiError.js';

/**
 * Comment Service
 * Handles comment creation and retrieval
 */

class CommentService {
  /**
   * Create a comment on a case
   * @param {string} caseId - Case ID
   * @param {string} message - Comment message
   * @param {string} userId - User ID
   * @returns {object} - Created comment
   */
  static async createComment(caseId, message, userId) {
    // Verify case exists
    const caseDoc = await Case.findById(caseId);
    if (!caseDoc) {
      throw new ApiError(404, 'Case not found');
    }

    // Create comment
    const comment = await Comment.create({
      caseId,
      userId,
      message: message.trim(),
    });

    return comment.populate('userId', 'name email');
  }

  /**
   * Get comments for a case with pagination
   * @param {string} caseId - Case ID
   * @param {object} query - Query parameters (page, limit)
   * @param {string} userId - Current user ID
   * @param {string} userRole - Current user role
   * @returns {object} - Comments and pagination info
   */
  static async getComments(caseId, query, userId, userRole) {
    // Verify case exists and user has access
    const caseDoc = await Case.findById(caseId);
    if (!caseDoc) {
      throw new ApiError(404, 'Case not found');
    }

    // Check authorization (agents can only view comments on their assigned cases)
    if (userRole === 'agent' && caseDoc.assignedTo?.toString() !== userId) {
      throw new ApiError(403, 'You do not have access to this case');
    }

    const { page = 1, limit = 20 } = query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get comments
    const comments = await Comment.find({ caseId })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Comment.countDocuments({ caseId });
    const totalPages = Math.ceil(total / parseInt(limit));

    return {
      comments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages,
      },
    };
  }

  /**
   * Delete a comment
   * @param {string} commentId - Comment ID
   * @param {string} userId - Current user ID (must be comment author)
   * @returns {object} - Deleted comment
   */
  static async deleteComment(commentId, userId) {
    const comment = await Comment.findById(commentId);
    if (!comment) {
      throw new ApiError(404, 'Comment not found');
    }

    // Verify user is the comment author
    if (comment.userId.toString() !== userId) {
      throw new ApiError(403, 'You can only delete your own comments');
    }

    // Delete comment
    await Comment.findByIdAndDelete(commentId);

    return comment;
  }
}

export default CommentService;
