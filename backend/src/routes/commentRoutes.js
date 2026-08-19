import express from 'express';
import {
  createComment,
  getComments,
  deleteComment,
} from '../controllers/commentController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// All comment routes require authentication
router.use(authMiddleware);

/**
 * POST /api/comments
 * Create a comment on a case
 * Body: { caseId, message }
 */
router.post('/', createComment);

/**
 * GET /api/comments
 * Get comments for a case
 * Query: { caseId, page, limit }
 */
router.get('/', getComments);

/**
 * DELETE /api/comments/:id
 * Delete a comment (only comment author)
 */
router.delete('/:id', deleteComment);

export default router;
