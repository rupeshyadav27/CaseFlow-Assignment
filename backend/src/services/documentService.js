import fs from 'fs';
import path from 'path';
import Document from '../models/Document.js';
import Case from '../models/Case.js';
import ApiError from '../utils/ApiError.js';

/**
 * Document Service
 * Handles document upload and retrieval
 */

class DocumentService {
  /**
   * Upload document
   * @param {string} caseId - Case ID
   * @param {object} file - Uploaded file object (from multer)
   * @param {string} userId - User ID
   * @returns {object} - Created document
   */
  static async uploadDocument(caseId, file, userId) {
    // Verify case exists
    const caseDoc = await Case.findById(caseId);
    if (!caseDoc) {
      // Delete uploaded file
      if (file) {
        fs.unlink(file.path, (err) => {
          if (err) console.error('Error deleting file:', err);
        });
      }
      throw new ApiError(404, 'Case not found');
    }

    // Verify user is the assigned agent
    if (caseDoc.assignedTo?.toString() !== userId) {
      // Delete uploaded file
      if (file) {
        fs.unlink(file.path, (err) => {
          if (err) console.error('Error deleting file:', err);
        });
      }
      throw new ApiError(403, 'You do not have permission to upload to this case');
    }

    // Create document record
    const document = await Document.create({
      caseId,
      uploadedBy: userId,
      originalName: file.originalname,
      fileName: file.filename,
      filePath: file.path,
      mimeType: file.mimetype,
      fileSize: file.size,
    });

    return document.populate('uploadedBy', 'name email');
  }

  /**
   * Get documents for a case
   * @param {string} caseId - Case ID
   * @param {string} userId - User ID
   * @param {string} userRole - User role
   * @returns {array} - Array of documents
   */
  static async getDocuments(caseId, userId, userRole) {
    // Verify case exists and user has access
    const caseDoc = await Case.findById(caseId);
    if (!caseDoc) {
      throw new ApiError(404, 'Case not found');
    }

    // Check authorization
    if (userRole === 'agent' && caseDoc.assignedTo?.toString() !== userId) {
      throw new ApiError(403, 'You do not have access to this case');
    }

    // Get documents
    const documents = await Document.find({ caseId })
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });

    return documents;
  }

  /**
   * Download document
   * @param {string} documentId - Document ID
   * @param {string} userId - User ID
   * @param {string} userRole - User role
   * @returns {object} - Document with file path
   */
  static async downloadDocument(documentId, userId, userRole) {
    const document = await Document.findById(documentId);
    if (!document) {
      throw new ApiError(404, 'Document not found');
    }

    // Verify user has access to the case
    const caseDoc = await Case.findById(document.caseId);
    if (!caseDoc) {
      throw new ApiError(404, 'Associated case not found');
    }

    // Check authorization
    if (userRole === 'agent' && caseDoc.assignedTo?.toString() !== userId) {
      throw new ApiError(403, 'You do not have access to this document');
    }

    // Verify file exists
    if (!fs.existsSync(document.filePath)) {
      throw new ApiError(404, 'File not found on server');
    }

    return document;
  }

  /**
   * Delete document
   * @param {string} documentId - Document ID
   * @param {string} userId - User ID
   * @param {string} userRole - User role
   * @returns {object} - Deleted document
   */
  static async deleteDocument(documentId, userId, userRole) {
    const document = await Document.findById(documentId);
    if (!document) {
      throw new ApiError(404, 'Document not found');
    }

    // Verify user has permission (agent or manager)
    const caseDoc = await Case.findById(document.caseId);
    if (!caseDoc) {
      throw new ApiError(404, 'Associated case not found');
    }

    // Only assigned agent or manager can delete
    if (userRole === 'agent' && caseDoc.assignedTo?.toString() !== userId) {
      throw new ApiError(403, 'You do not have permission to delete this document');
    }

    // Delete file from disk
    try {
      if (fs.existsSync(document.filePath)) {
        fs.unlinkSync(document.filePath);
      }
    } catch (error) {
      console.error('Error deleting file:', error);
      throw new ApiError(500, 'Error deleting file from server');
    }

    // Delete document record
    await Document.findByIdAndDelete(documentId);

    return document;
  }
}

export default DocumentService;
