# Backend - Case Management System API

Express.js + MongoDB backend for the Case Management System.

## Overview

This is the REST API backend that handles:
- User authentication and JWT token management
- Case CRUD operations and workflow management
- Document upload and management
- Comments and collaboration
- Audit logging
- Role-based authorization

## Quick Start

### Prerequisites
- Node.js v16+
- npm or yarn
- MongoDB Atlas account

### Setup

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your MongoDB URI and JWT secret
nano .env

# Seed database with sample data
npm run seed

# Start development server
npm run dev
```

Server runs on `http://localhost:5000`

## Available Scripts

```bash
npm run dev        # Development server with hot reload (nodemon)
npm start          # Production server
npm run seed       # Populate database with sample data
npm test           # Run Jest tests
npm run test:watch # Run tests in watch mode
```

## Environment Variables

See `.env.example` for all available variables:

```
PORT                 # Server port (default: 5000)
NODE_ENV             # Environment mode (development/production)
MONGODB_URI          # MongoDB connection string
JWT_SECRET           # Secret key for JWT signing
JWT_EXPIRES_IN       # JWT expiration time (default: 7d)
FRONTEND_URL         # Frontend URL for CORS
UPLOAD_DIR           # Directory for file uploads (default: uploads)
MAX_FILE_SIZE        # Maximum file size in bytes (default: 10485760)
```

## Project Structure

```
src/
├── config/          # Database configuration
│   └── db.js
├── models/          # Mongoose schemas
│   ├── User.js
│   ├── Case.js
│   ├── Document.js
│   ├── Comment.js
│   └── AuditLog.js
├── controllers/     # Route handlers
│   ├── authController.js
│   ├── caseController.js
│   ├── documentController.js
│   ├── commentController.js
│   └── dashboardController.js
├── services/        # Business logic
│   ├── authService.js
│   ├── caseService.js
│   ├── auditService.js
│   └── dashboardService.js
├── routes/          # Route definitions
│   ├── authRoutes.js
│   ├── caseRoutes.js
│   ├── documentRoutes.js
│   ├── commentRoutes.js
│   └── dashboardRoutes.js
├── middleware/      # Custom middleware
│   ├── authMiddleware.js
│   ├── roleMiddleware.js
│   ├── uploadMiddleware.js
│   ├── validationMiddleware.js
│   └── errorMiddleware.js
├── validators/      # Input validation
│   ├── authValidator.js
│   ├── caseValidator.js
│   ├── commentValidator.js
│   └── documentValidator.js
├── utils/           # Utility functions
│   ├── generateToken.js
│   ├── statusTransitions.js
│   └── seed.js
├── uploads/         # File storage (gitignored)
├── app.js           # Express app setup
└── server.js        # Server entry point
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `GET /api/health` - Health check

### Cases
- `GET /api/cases` - List cases with filters
- `POST /api/cases` - Create case (Manager)
- `GET /api/cases/:id` - Get case details
- `PATCH /api/cases/:id/status` - Update status
- `PATCH /api/cases/:id/assign` - Assign case (Manager)

### Documents
- `GET /api/cases/:id/documents` - List documents
- `POST /api/cases/:id/documents` - Upload file
- `GET /api/documents/:id/download` - Download file
- `DELETE /api/documents/:id` - Delete file

### Comments
- `GET /api/cases/:id/comments` - List comments
- `POST /api/cases/:id/comments` - Add comment

### Audit Logs
- `GET /api/cases/:id/audit-logs` - Get audit history

### Dashboard
- `GET /api/dashboard/stats` - Get statistics

## Middleware Stack

### Request Processing Order
1. `morgan` - HTTP request logging
2. `helmet` - Security headers
3. `cors` - Cross-origin request handling
4. `express.json()` - JSON body parsing
5. `express.urlencoded()` - URL-encoded body parsing

### Route-Level Middleware
- `authMiddleware` - JWT verification
- `roleMiddleware` - Role checking
- `uploadMiddleware` - File upload handling
- `validationMiddleware` - Input validation
- `errorMiddleware` - Error handling (last)

## Database Models

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: enum ["manager", "agent"],
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Case
```javascript
{
  clientName: String,
  subjectName: String,
  caseType: String,
  dueDate: Date,
  assignedTo: ObjectId (ref User),
  createdBy: ObjectId (ref User),
  status: enum ["New", "Assigned", "In Progress", "Submitted", "Cleared", "Discrepant"],
  createdAt: Date,
  updatedAt: Date
}
```

### Document
```javascript
{
  caseId: ObjectId (ref Case),
  uploadedBy: ObjectId (ref User),
  originalName: String,
  fileName: String,
  filePath: String,
  mimeType: String,
  fileSize: Number,
  createdAt: Date
}
```

### Comment
```javascript
{
  caseId: ObjectId (ref Case),
  userId: ObjectId (ref User),
  message: String,
  createdAt: Date,
  updatedAt: Date
}
```

### AuditLog
```javascript
{
  caseId: ObjectId (ref Case),
  changedBy: ObjectId (ref User),
  fromStatus: String,
  toStatus: String,
  action: String,
  createdAt: Date
}
```

## Status Transition Rules

Valid transitions (enforced server-side):
```
New → Assigned (Manager)
Assigned → In Progress (Agent)
In Progress → Submitted (Agent)
Submitted → Cleared (Manager)
Submitted → Discrepant (Manager)
```

Invalid transitions return HTTP 400.

## Authorization Rules

### Manager
- ✅ Create cases
- ✅ Assign cases
- ✅ View all cases
- ✅ Clear submitted cases
- ✅ Mark cases discrepant

### Agent
- ✅ View assigned cases
- ✅ Start cases (Assigned → In Progress)
- ✅ Submit cases (In Progress → Submitted)
- ✅ Upload documents
- ✅ Add comments
- ❌ Cannot create cases
- ❌ Cannot assign cases
- ❌ Cannot clear or mark discrepant
- ❌ Cannot view other agents' cases

## File Upload

- **Allowed formats:** PDF, JPG, JPEG, PNG, WEBP
- **Max size:** 10 MB (configurable via `MAX_FILE_SIZE`)
- **Storage:** `backend/uploads/` directory
- **Access:** Only assigned agent can upload; anyone with case access can download

## Testing

Run test suite:
```bash
npm test            # Run all tests
npm run test:watch  # Run in watch mode
```

Tests cover:
- Authentication and JWT
- Authorization (role-based)
- Case workflow and transitions
- Document upload
- Comments
- Audit logging

Expected coverage: 70%+

## Security Checklist

- [x] Password hashing with bcryptjs
- [x] JWT token authentication
- [x] Role-based access control
- [x] Input validation on all endpoints
- [x] Server-side authorization checks
- [x] Helmet security headers
- [x] CORS configuration
- [x] File upload validation
- [x] Audit logging
- [x] No password in responses
- [x] No secrets in .env.example

## Seed Data

Run `npm run seed` to populate database with:
- 1 Manager user
- 1 Agent user
- Sample cases in various statuses
- Sample documents and comments
- Automatic audit logs

Seed creates realistic test scenarios for manual testing.

## Error Handling

All errors return consistent JSON format:
```json
{
  "success": false,
  "message": "Error description",
  "errors": []
}
```

HTTP Status Codes:
- `200` - OK
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (invalid/missing JWT)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

## Deployment

See [docs/deployment.md](../docs/deployment.md) for:
- Render deployment steps
- MongoDB Atlas configuration
- Environment variable setup
- Production considerations

## Troubleshooting

### MongoDB Connection Error
- Check MONGODB_URI in .env
- Verify MongoDB Atlas cluster is running
- Confirm IP whitelist includes your IP

### JWT Token Error
- Verify JWT_SECRET in .env
- Check token hasn't expired
- Ensure Authorization header format: `Bearer <token>`

### File Upload Error
- Verify UPLOAD_DIR exists
- Check file size < MAX_FILE_SIZE
- Confirm file type in allowed list

### CORS Error
- Check FRONTEND_URL in .env
- Verify backend includes frontend origin
- Ensure credentials are properly configured

## Dependencies

### Production
- `express` - Web framework
- `mongoose` - MongoDB ODM
- `jsonwebtoken` - JWT handling
- `bcryptjs` - Password hashing
- `multer` - File upload
- `helmet` - Security headers
- `cors` - CORS handling
- `morgan` - Logging
- `dotenv` - Environment variables
- `express-validator` - Input validation

### Development
- `nodemon` - Auto-restart on changes
- `jest` - Testing framework
- `supertest` - HTTP testing

## Contributing

When adding new features:
1. Create models in `src/models/`
2. Create controller in `src/controllers/`
3. Create service in `src/services/` for business logic
4. Create validator in `src/validators/`
5. Create routes in `src/routes/`
6. Add tests in `tests/`
7. Update this README

## License

MIT
