import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import authRoutes from './routes/authRoutes.js';
import caseRoutes from './routes/caseRoutes.js';
import documentRoutes from './routes/documentRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import errorMiddleware from './middleware/errorMiddleware.js';

const app = express();

/**
 * Middleware Stack
 */

// Security and logging
app.use(helmet());
app.use(morgan('combined'));

// CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

/**
 * Health Check
 */
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Backend is running',
    timestamp: new Date().toISOString(),
  });
});

/**
 * API Routes
 */

// Authentication routes
app.use('/api/auth', authRoutes);

// Case routes
app.use('/api/cases', caseRoutes);

// Document routes
app.use('/api/documents', documentRoutes);

// Comment routes
app.use('/api/comments', commentRoutes);

// Dashboard routes
app.use('/api/dashboard', dashboardRoutes);

/**
 * 404 Handler
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

/**
 * Error Handling Middleware
 * Must be last
 */
app.use(errorMiddleware);

export default app;
