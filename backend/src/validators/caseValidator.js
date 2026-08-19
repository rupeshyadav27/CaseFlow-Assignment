/**
 * Case Validation
 * Validates case data
 */

const VALID_CASE_TYPES = [
  'Identity Verification',
  'Document Verification',
  'Compliance',
  'Background Check',
  'Other',
];

const VALID_STATUSES = [
  'New',
  'Assigned',
  'In Progress',
  'Submitted',
  'Cleared',
  'Discrepant',
];

/**
 * Validate case creation data
 */
const validateCaseCreation = (data) => {
  const errors = [];

  // Validate clientName
  if (!data.clientName || data.clientName.trim() === '') {
    errors.push({
      field: 'clientName',
      message: 'Client name is required',
    });
  } else if (data.clientName.trim().length > 100) {
    errors.push({
      field: 'clientName',
      message: 'Client name cannot exceed 100 characters',
    });
  }

  // Validate subjectName
  if (!data.subjectName || data.subjectName.trim() === '') {
    errors.push({
      field: 'subjectName',
      message: 'Subject name is required',
    });
  } else if (data.subjectName.trim().length > 100) {
    errors.push({
      field: 'subjectName',
      message: 'Subject name cannot exceed 100 characters',
    });
  }

  // Validate caseType
  if (!data.caseType) {
    errors.push({
      field: 'caseType',
      message: 'Case type is required',
    });
  } else if (!VALID_CASE_TYPES.includes(data.caseType)) {
    errors.push({
      field: 'caseType',
      message: `Case type must be one of: ${VALID_CASE_TYPES.join(', ')}`,
    });
  }

  // Validate dueDate
  if (!data.dueDate) {
    errors.push({
      field: 'dueDate',
      message: 'Due date is required',
    });
  } else {
    const dueDate = new Date(data.dueDate);
    if (isNaN(dueDate.getTime())) {
      errors.push({
        field: 'dueDate',
        message: 'Invalid due date format',
      });
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate status update
 */
const validateStatusUpdate = (data) => {
  const errors = [];

  if (!data.status) {
    errors.push({
      field: 'status',
      message: 'Status is required',
    });
  } else if (!VALID_STATUSES.includes(data.status)) {
    errors.push({
      field: 'status',
      message: `Status must be one of: ${VALID_STATUSES.join(', ')}`,
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate case assignment
 */
const validateCaseAssignment = (data) => {
  const errors = [];

  if (!data.agentId) {
    errors.push({
      field: 'agentId',
      message: 'Agent ID is required',
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export {
  validateCaseCreation,
  validateStatusUpdate,
  validateCaseAssignment,
  VALID_CASE_TYPES,
  VALID_STATUSES,
};
