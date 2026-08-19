import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    caseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Case',
      required: [true, 'Audit log must be associated with a case'],
      index: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Audit log must record who made the change'],
    },
    fromStatus: {
      type: String,
      required: [true, 'Please provide previous status'],
    },
    toStatus: {
      type: String,
      required: [true, 'Please provide new status'],
    },
    action: {
      type: String,
      required: [true, 'Please provide action description'],
      trim: true,
      maxlength: [500, 'Action description cannot exceed 500 characters'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: { updatedAt: false }, // Don't update on change
  }
);

// Create index for efficient querying
auditLogSchema.index({ caseId: 1, createdAt: -1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

export default AuditLog;
