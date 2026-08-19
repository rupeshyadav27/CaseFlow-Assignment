/**
 * Authentication Validation
 * Validates login request data
 */

const validateLogin = (data) => {
  const errors = [];

  // Validate email
  if (!data.email) {
    errors.push({
      field: 'email',
      message: 'Email is required',
    });
  } else if (!/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(data.email)) {
    errors.push({
      field: 'email',
      message: 'Please provide a valid email',
    });
  }

  // Validate password
  if (!data.password) {
    errors.push({
      field: 'password',
      message: 'Password is required',
    });
  } else if (data.password.length < 1) {
    errors.push({
      field: 'password',
      message: 'Password must not be empty',
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

const validateRegister = (data) => {
  const errors = [];

  if (!data.name || data.name.trim() === '') {
    errors.push({ field: 'name', message: 'Name is required' });
  } else if (data.name.trim().length > 100) {
    errors.push({ field: 'name', message: 'Name cannot exceed 100 characters' });
  }

  const loginValidation = validateLogin(data);
  errors.push(...loginValidation.errors);

  if (!data.password || data.password.length < 6) {
    errors.push({ field: 'password', message: 'Password must be at least 6 characters' });
  }

  if (!['manager', 'agent'].includes(data.role)) {
    errors.push({ field: 'role', message: 'Role must be manager or agent' });
  }

  return { isValid: errors.length === 0, errors };
};

export { validateLogin, validateRegister };
