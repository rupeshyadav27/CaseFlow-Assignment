import DocumentService from '../services/documentService.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Document Controller
 * Handles all document-related endpoints
 */

/**
 * POST /api/documents
 * Upload a document
 */
const uploadDocument = asyncHandler(async (req, res) => {
  const { caseId } = req.body;

  // Validate caseId
  if (!caseId) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: [{ field: 'caseId', message: 'Case ID is required' }],
    });
  }

  // Check if file was uploaded
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: [{ field: 'file', message: 'No file uploaded' }],
    });
  }

  // Upload document
  const document = await DocumentService.uploadDocument(caseId, req.file, req.user.id);

  res.status(201).json({
    success: true,
    message: 'Document uploaded successfully',
    data: { document },
  });
});

/**
 * GET /api/documents
 * Get documents for a case
 */
const getDocuments = asyncHandler(async (req, res) => {
  const { caseId } = req.query;

  // Validate caseId
  if (!caseId) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: [{ field: 'caseId', message: 'Case ID is required' }],
    });
  }

  // Get documents
  const documents = await DocumentService.getDocuments(caseId, req.user.id, req.user.role);

  res.status(200).json({
    success: true,
    message: 'Documents retrieved successfully',
    data: { documents },
  });
});

/**
 * GET /api/documents/:id/download
 * Download a document
 */
const downloadDocument = asyncHandler(async (req, res) => {
  const document = await DocumentService.downloadDocument(
    req.params.id,
    req.user.id,
    req.user.role
  );

  // Send file for download
  res.download(document.filePath, document.originalName, (err) => {
    if (err) {
      console.error('Error downloading file:', err);
    }
  });
});

/**
 * DELETE /api/documents/:id
 * Delete a document
 */
const deleteDocument = asyncHandler(async (req, res) => {
  const document = await DocumentService.deleteDocument(
    req.params.id,
    req.user.id,
    req.user.role
  );

  res.status(200).json({
    success: true,
    message: 'Document deleted successfully',
    data: { document },
  });
});

export { uploadDocument, getDocuments, downloadDocument, deleteDocument };
