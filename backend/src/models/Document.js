import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    caseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Case',
      required: [true, 'Document must be associated with a case'],
      index: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Document must have an uploader'],
    },
    originalName: {
      type: String,
      required: [true, 'Please provide original file name'],
      trim: true,
    },
    fileName: {
      type: String,
      required: [true, 'Please provide stored file name'],
      trim: true,
    },
    filePath: {
      type: String,
      required: [true, 'Please provide file path'],
      trim: true,
    },
    mimeType: {
      type: String,
      required: [true, 'Please provide MIME type'],
      enum: {
        values: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
        message: 'MIME type must be one of: application/pdf, image/jpeg, image/png, image/webp',
      },
    },
    fileSize: {
      type: Number,
      required: [true, 'Please provide file size'],
      max: [10485760, 'File size cannot exceed 10MB'],
    },
  },
  {
    timestamps: true,
  }
);

const Document = mongoose.model('Document', documentSchema);

export default Document;
