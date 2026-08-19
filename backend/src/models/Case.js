import mongoose from 'mongoose';

const caseSchema = new mongoose.Schema(
  {
    clientName: {
      type: String,
      required: [true, 'Please provide a client name'],
      trim: true,
      maxlength: [100, 'Client name cannot exceed 100 characters'],
      index: true,
    },
    subjectName: {
      type: String,
      required: [true, 'Please provide a subject name'],
      trim: true,
      maxlength: [100, 'Subject name cannot exceed 100 characters'],
      index: true,
    },
    caseType: {
      type: String,
      required: [true, 'Please provide a case type'],
      enum: {
        values: [
          'Identity Verification',
          'Document Verification',
          'Compliance',
          'Background Check',
          'Other',
        ],
        message:
          'Case type must be one of: Identity Verification, Document Verification, Compliance, Background Check, Other',
      },
    },
    dueDate: {
      type: Date,
      required: [true, 'Please provide a due date'],
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: ['New', 'Assigned', 'In Progress', 'Submitted', 'Cleared', 'Discrepant'],
        message:
          'Status must be one of: New, Assigned, In Progress, Submitted, Cleared, Discrepant',
      },
      default: 'New',
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Case must be created by a user'],
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create compound index for efficient querying
caseSchema.index({ createdAt: -1, status: 1 });
caseSchema.index({ assignedTo: 1, status: 1 });

const Case = mongoose.model('Case', caseSchema);

export default Case;
