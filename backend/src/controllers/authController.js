import AuthService from '../services/authService.js';
import { validateLogin, validateRegister } from '../validators/authValidator.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Authentication Controller
 * Handles auth endpoints
 */

/**
 * POST /api/auth/login
 * Login user
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validate input
  const validation = validateLogin({ email, password });
  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: validation.errors,
    });
  }

  // Call service to authenticate
  const result = await AuthService.login(email, password);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: result,
  });
});

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  const validation = validateRegister({ name, email, password, role });

  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: validation.errors,
    });
  }

  const result = await AuthService.register(name, email, password, role);

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: result,
  });
});

/**
 * GET /api/auth/me
 * Get current user info
 */
const me = asyncHandler(async (req, res) => {
  const user = await AuthService.getUserById(req.user.id);

  res.status(200).json({
    success: true,
    message: 'User information retrieved',
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    },
  });
});

const getAgents = asyncHandler(async (req, res) => {
  const agents = await AuthService.getAgents();

  res.status(200).json({
    success: true,
    message: 'Agents retrieved successfully',
    data: { agents },
  });
});

export { login, register, me, getAgents };
