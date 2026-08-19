# Case Management System

A production-ready **Case Management Web Application** for managing client cases through a modern web interface. Built with the **MERN stack** (MongoDB, Express, React, Node.js).

## Overview

This application replaces spreadsheet-based case management workflows with a professional web application featuring:

- **Two distinct user roles**: Manager and Agent with role-based access control
- **Case workflow**: Track cases from creation through review and closure
- **Document management**: Upload and store supporting documents/photos
- **Comments & collaboration**: Add notes and comments throughout the case lifecycle
- **Audit trail**: Complete history of all case status changes
- **Search & filtering**: Find cases by client, subject, type, or status
- **Responsive UI**: Works seamlessly on desktop, tablet, and mobile devices

## Technology Stack

### Frontend
- **React** 18 - Modern UI library
- **Vite** - Ultra-fast build tool
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first styling
- **Axios** - HTTP client with interceptors
- **React Hook Form** + **Zod** - Form validation
- **Lucide React** - Icon library
- **React Toastify** - Toast notifications

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** + **Mongoose** - Database and ODM
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **Helmet** - Security headers
- **Morgan** - HTTP request logging
- **Express-validator** - Input validation

### Database
- **MongoDB Atlas** - Cloud-hosted NoSQL database (free tier)

### Deployment
- **Frontend**: Vercel or Netlify
- **Backend**: Render, Railway, or Fly.io
- **Database**: MongoDB Atlas Free Tier

## Project Structure

```
case-management-system/
├── frontend/                    # React + Vite application
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/         # Reusable React components
│   │   │   ├── common/         # Shared components (buttons, modals, etc)
│   │   │   ├── layout/         # Navigation, sidebar, navbar
│   │   │   ├── cases/          # Case-related components
│   │   │   ├── documents/      # Document upload/list
│   │   │   └── comments/       # Comments section
│   │   ├── pages/              # Page components (routes)
│   │   │   ├── auth/           # Login page
│   │   │   ├── manager/        # Manager-only pages
│   │   │   └── agent/          # Agent-only pages
│   │   ├── services/           # API call modules
│   │   ├── context/            # React Context (auth state)
│   │   ├── routes/             # Route definitions and protection
│   │   ├── utils/              # Utility functions
│   │   ├── constants/          # Constants and enums
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── backend/                     # Express + MongoDB application
│   ├── src/
│   │   ├── config/             # Database configuration
│   │   ├── models/             # Mongoose schemas
│   │   ├── controllers/        # Route handlers
│   │   ├── services/           # Business logic
│   │   ├── routes/             # Route definitions
│   │   ├── middleware/         # Custom middleware
│   │   ├── validators/         # Input validation
│   │   ├── utils/              # Utility functions
│   │   ├── uploads/            # File storage directory
│   │   ├── app.js              # Express app setup
│   │   └── server.js           # Server entry point
│   ├── tests/                  # Jest test files
│   ├── .env.example
│   └── package.json
│
├── docs/                        # Documentation
│   ├── api.md                  # API endpoint documentation
│   ├── architecture.md         # System architecture overview
│   └── deployment.md           # Deployment guide
│
├── postman/                     # Postman collection for API testing
│   └── Case-Management-API.json
│
├── .gitignore                   # Git ignore rules
└── README.md                    # This file
```

## Features

### Manager Features
- ✅ Login with email and password
- ✅ Create new cases
- ✅ View all cases in the system
- ✅ Search cases by client name, subject name, or case type
- ✅ Filter cases by status or assigned agent
- ✅ Paginate through case list
- ✅ Assign cases to agents
- ✅ View detailed case information
- ✅ Review case documents and comments
- ✅ Clear submitted cases (mark as complete)
- ✅ Mark submitted cases as discrepant
- ✅ View complete audit history and status timeline
- ✅ View dashboard statistics

### Agent Features
- ✅ Login with email and password
- ✅ View only assigned cases
- ✅ Search assigned cases by client, subject, or type
- ✅ Filter assigned cases by status
- ✅ View case details
- ✅ Start working on an assigned case
- ✅ Upload supporting documents (PDF, images)
- ✅ Add comments/notes to cases
- ✅ Submit completed cases
- ✅ View status timeline
- ✅ View case documents and comments
- ❌ Cannot view other agents' cases
- ❌ Cannot create or assign cases
- ❌ Cannot clear or mark cases discrepant

## Case Status Workflow

Cases flow through these statuses (enforced server-side):

```
            New
             ↓
          Assigned
             ↓
         In Progress
             ↓
          Submitted
            ↙   ↘
        Cleared   Discrepant
```

**Status Rules:**
- **Manager** can: Create (New) → Assign (Assigned), Review (Submitted) → Clear or Mark Discrepant
- **Agent** can: Start (Assigned → In Progress), Progress work, Submit (In Progress → Submitted)
- **Agent** cannot: Create, assign, or final review
- **Manager** cannot: Start work or submit cases

## Getting Started

### Prerequisites
- Node.js v16 or higher
- npm or yarn
- MongoDB Atlas account (free tier available)
- Git

### Local Setup

#### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/case-management-system.git
cd case-management-system
```

#### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Edit .env and add your MongoDB URI and JWT secret
# Get your MongoDB Atlas connection string from: https://www.mongodb.com/cloud/atlas

# Seed database with sample data
npm run seed

# Start development server (runs on http://localhost:5000)
npm run dev
```

#### 3. Frontend Setup
```bash
cd ../frontend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Start development server (runs on http://localhost:5173)
npm run dev
```

#### 4. Access the Application
- Open http://localhost:5173 in your browser
- Login with test credentials (see below)

## Test Credentials

Use these credentials to test the application locally:

### Manager Account
- **Email:** manager@example.com
- **Password:** Manager@123

### Agent Account
- **Email:** agent@example.com
- **Password:** Agent@123

## MongoDB Setup

### Using MongoDB Atlas (Free Tier)

1. Visit https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a new cluster (free tier)
4. Create a database user
5. Get your connection string: `mongodb+srv://username:password@cluster.mongodb.net/case-management`
6. Add it to your backend `.env` file as `MONGODB_URI`

**Note:** Allow network access from your IP address in MongoDB Atlas security settings.

## Environment Variables

### Backend (.env)
```
PORT=5000                                          # Server port
NODE_ENV=development                               # Environment mode
MONGODB_URI=mongodb+srv://...                     # MongoDB connection string
JWT_SECRET=your_secret_key                        # JWT signing key
JWT_EXPIRES_IN=7d                                 # Token expiration
FRONTEND_URL=http://localhost:5173                # Frontend URL for CORS
UPLOAD_DIR=uploads                                # Directory for file uploads
MAX_FILE_SIZE=10485760                            # Max file size (10MB)
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api           # Backend API URL
```

**⚠️ Important:** Never commit `.env` files. Use `.env.example` as template.

## Available Scripts

### Backend
```bash
npm run dev        # Start development server with hot reload
npm start          # Start production server
npm run seed       # Populate database with sample data
npm test           # Run test suite
npm run test:watch # Run tests in watch mode
```

### Frontend
```bash
npm run dev        # Start development server (http://localhost:5173)
npm run build      # Build for production
npm run preview    # Preview production build locally
```

## API Endpoints

All API endpoints require JWT authentication (except `/api/auth/login` and `/api/health`).

### Authentication
- `POST /api/auth/login` - Login with email and password
- `GET /api/auth/me` - Get current user information
- `GET /api/health` - Health check endpoint

### Cases
- `GET /api/cases` - List cases (with search, filter, pagination)
- `POST /api/cases` - Create new case (Manager only)
- `GET /api/cases/:id` - Get case details
- `PATCH /api/cases/:id/status` - Update case status
- `PATCH /api/cases/:id/assign` - Assign case to agent (Manager only)

### Documents
- `GET /api/cases/:id/documents` - List case documents
- `POST /api/cases/:id/documents` - Upload document
- `GET /api/documents/:id/download` - Download document
- `DELETE /api/documents/:id` - Delete document

### Comments
- `GET /api/cases/:id/comments` - List case comments
- `POST /api/cases/:id/comments` - Add comment

### Audit Logs
- `GET /api/cases/:id/audit-logs` - Get case audit history

### Dashboard
- `GET /api/dashboard/stats` - Get statistics

See [docs/api.md](docs/api.md) for complete API documentation.

## Deployment

### Deploy Backend (Render)
1. Push code to GitHub
2. Create new service on Render
3. Connect GitHub repository
4. Set environment variables
5. Deploy

See [docs/deployment.md](docs/deployment.md) for detailed instructions.

### Deploy Frontend (Vercel)
1. Connect GitHub repository to Vercel
2. Set `VITE_API_URL` environment variable
3. Deploy

## Security Features

- ✅ JWT-based authentication
- ✅ Password hashing with bcryptjs
- ✅ Role-based access control (Manager/Agent)
- ✅ Server-side authorization checks
- ✅ Input validation on backend
- ✅ Helmet security headers
- ✅ CORS configuration
- ✅ Secure file upload validation
- ✅ Audit logging for compliance

## Assumptions

1. A case can be assigned to only one agent at a time
2. Agents cannot modify cases after they're submitted
3. Cases require at least one supporting document before submission
4. Uploaded files are stored locally on the backend
5. Case types are predefined (can be modified later)
6. JWT tokens expire after 7 days
7. Managers have full access; agents have restricted access
8. All business rules are enforced server-side
9. Audit logs are immutable and automatically created

## File Upload Specifications

**Supported Formats:**
- PDF
- JPG / JPEG
- PNG
- WEBP

**Limits:**
- Maximum file size: 10 MB per file
- Files stored in: `backend/uploads/`

**Production Note:** For production deployments, consider using cloud storage like AWS S3 or Cloudinary instead of local storage.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React + Vite)              │
│  Running on: http://localhost:5173                      │
│  - Authentication (JWT in localStorage)                 │
│  - Role-based routing                                   │
│  - Form validation with Zod                             │
└──────────────────────┬──────────────────────────────────┘
                       │ (HTTP/REST API)
                       ↓
┌─────────────────────────────────────────────────────────┐
│               Backend (Express + Node.js)               │
│  Running on: http://localhost:5000                      │
│  - JWT verification middleware                          │
│  - Role-based authorization                             │
│  - Mongoose ODM for MongoDB                             │
│  - Multer for file uploads                              │
└──────────────────────┬──────────────────────────────────┘
                       │
                       ↓
┌─────────────────────────────────────────────────────────┐
│           MongoDB Database (Atlas)                      │
│  Collections:                                           │
│  - users (Manager, Agent accounts)                      │
│  - cases (Case data and metadata)                       │
│  - documents (File metadata)                            │
│  - comments (Case comments)                             │
│  - auditlogs (Status change history)                    │
└─────────────────────────────────────────────────────────┘
```

## Testing

Backend tests validate:
- Login and JWT authentication
- Authorization checks (role-based access)
- Case workflow and status transitions
- File upload restrictions
- Comment creation
- Audit logging

Run tests:
```bash
cd backend
npm test           # Run all tests once
npm run test:watch # Run tests in watch mode
```

## Development Roadmap

- [x] Phase 1: Project structure and setup
- [x] Phase 2-7: Backend core functionality
- [x] Phase 8-16: Frontend UI and components
- [ ] Phase 17: Backend testing
- [ ] Phase 18: Database seeding and documentation
- [ ] Phase 19-20: Deployment and production setup

## Troubleshooting

### MongoDB Connection Error
- Check MongoDB Atlas cluster is running
- Verify IP whitelist includes your IP
- Confirm connection string in `.env` is correct

### CORS Error
- Ensure backend CORS includes frontend URL
- Check `FRONTEND_URL` in backend `.env`

### File Upload Not Working
- Check `UPLOAD_DIR` folder exists
- Verify file size is under 10MB
- Confirm file type is supported (PDF, JPG, PNG, WEBP)

### 403 Forbidden Errors
- Verify JWT token is valid and not expired
- Check user role has permission for the operation
- Ensure agent accessing only assigned cases

## Support & Issues

For issues or questions:
1. Check existing documentation in `docs/`
2. Review API documentation in `docs/api.md`
3. Check error message and HTTP status code
4. Verify test credentials work correctly

## License

MIT License - See LICENSE file for details

## Quick Development Timeline

- **Backend core**: 10-12 hours
- **Frontend development**: 10-12 hours
- **Testing & documentation**: 3-5 hours
- **Deployment**: 2-3 hours

**Total estimated time**: 25-32 hours

---

**Last Updated:** August 19, 2026  
**Status:** In Development
