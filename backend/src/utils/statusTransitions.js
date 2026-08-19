/**
 * Status Transition Configuration
 * Defines valid status transitions and role-based permissions
 */

// Valid status transitions (regardless of role)
const STATUS_TRANSITIONS = {
  New: ['Assigned'],
  Assigned: ['In Progress'],
  'In Progress': ['Submitted'],
  Submitted: ['Cleared', 'Discrepant'],
  Cleared: [],
  Discrepant: [],
};

// Role-based permissions for status transitions
const ROLE_BASED_TRANSITIONS = {
  manager: {
    Submitted: ['Cleared', 'Discrepant'],
  },
  agent: {
    Assigned: ['In Progress'],
    'In Progress': ['Submitted'],
  },
};

/**
 * Check if status transition is valid
 * @param {string} currentStatus - Current case status
 * @param {string} newStatus - Desired new status
 * @param {string} userRole - User role (manager or agent)
 * @returns {boolean} - True if transition is valid
 */
const isValidStatusTransition = (currentStatus, newStatus, userRole) => {
  // Check if transition exists in general rules
  if (!STATUS_TRANSITIONS[currentStatus]?.includes(newStatus)) {
    return false;
  }

  // Check if user role is allowed to perform this transition
  const allowedTransitions = ROLE_BASED_TRANSITIONS[userRole];
  if (!allowedTransitions?.[currentStatus]?.includes(newStatus)) {
    return false;
  }

  return true;
};

/**
 * Get allowed next statuses for current status and role
 * @param {string} currentStatus - Current case status
 * @param {string} userRole - User role
 * @returns {array} - Array of allowed next statuses
 */
const getAllowedNextStatuses = (currentStatus, userRole) => {
  const roleTransitions = ROLE_BASED_TRANSITIONS[userRole];
  return roleTransitions?.[currentStatus] || [];
};

export { isValidStatusTransition, getAllowedNextStatuses, STATUS_TRANSITIONS };
