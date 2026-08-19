import express from 'express';
import {
  uploadDocument,
  getDocuments,
  downloadDocument,
  deleteDocument,
} from '../controllers/documentController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import uploadMiddleware from '../middleware/uploadMiddleware.js';

const router = express.Router();

// All document routes require authentication
router.use(authMiddleware);

/**
 * POST /api/documents
 * Upload a document
 * Requires: caseId (in body), file (multipart)
 * Only assigned agents can upload
 */
router.post('/', uploadMiddleware, uploadDocument);

/**
 * GET /api/documents
 * Get documents for a case
 * Query params: caseId (required)
 */
router.get('/', getDocuments);

/**
 * GET /api/documents/:id/download
 * Download a document
 */
router.get('/:id/download', downloadDocument);

/**
 * DELETE /api/documents/:id
 * Delete a document
 * Only assigned agent or manager can delete
 */
router.delete('/:id', deleteDocument);

export default router;
