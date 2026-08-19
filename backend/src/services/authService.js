import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import ApiError from '../utils/ApiError.js';

/**
 * Authentication Service
 * Handles user login and authentication logic
 */

class AuthService {
  static formatAuthResult(user) {
    return {
      token: generateToken(user._id, user.role),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  static async register(name, email, password, role) {
    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role,
      isActive: true,
    });

    return AuthService.formatAuthResult(user);
  }

  /**
   * Login user and return token
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {object} - Token and user info
   */
  static async login(email, password) {
    // Find user by email (include password field for comparison)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      throw new ApiError(400, 'Invalid email or password');
    }

    // Check if user is active
    if (!user.isActive) {
      throw new ApiError(400, 'User account is inactive');
    }

    // Verify password
    const isPasswordValid = await user.matchPassword(password);

    if (!isPasswordValid) {
      throw new ApiError(400, 'Invalid email or password');
    }

    // Return token and user info (without password)
    return AuthService.formatAuthResult(user);
  }

  /**
   * Get user by ID
   * @param {string} userId - User ID
   * @returns {object} - User info
   */
  static async getUserById(userId) {
    const user = await User.findById(userId);

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    return user;
  }

  static async getAgents() {
    return User.find({ role: 'agent', isActive: true })
      .select('name email role')
      .sort({ name: 1 });
  }
}

export default AuthService;
