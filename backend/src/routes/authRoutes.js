import express from 'express';
import { getAgents, login, me, register } from '../controllers/authController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = express.Router();

/**
 * POST /api/auth/login
 * Public endpoint - Login user
 */
router.post('/login', login);

router.post('/register', register);

/**
 * GET /api/auth/me
 * Protected endpoint - Get current user
 */
router.get('/me', authMiddleware, me);

router.get('/agents', authMiddleware, roleMiddleware('manager'), getAgents);

export default router;
