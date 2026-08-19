# Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      Frontend (React + Vite)                    │
│                   http://localhost:5173                         │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ Routes (Protected & Role-based)                        │    │
│  ├─────────────────────────────────────────────────────────┤    │
│  │ Components                  │ Services (API Calls)      │    │
│  │ ├─ Pages                    │ ├─ authService           │    │
│  │ ├─ Layout                   │ ├─ caseService           │    │
│  │ ├─ Cases                    │ ├─ documentService       │    │
│  │ ├─ Documents                │ └─ commentService        │    │
│  │ ├─ Comments                 │                          │    │
│  │ └─ Common                   │                          │    │
│  ├─────────────────────────────────────────────────────────┤    │
│  │ AuthContext (JWT Token, User Info)                     │    │
│  ├─────────────────────────────────────────────────────────┤    │
│  │ Axios Interceptors (JWT Authorization, Error Handling) │    │
│  └─────────────────────────────────────────────────────────┘    │
└────────────────────┬──────────────────────────────────────────────┘
                     │ HTTP/REST (Axios)
                     ↓
┌────────────────────────────────────────────────────────────────────┐
│                  Backend (Express + Node.js)                       │
│              http://localhost:5000/api                             │
├────────────────────────────────────────────────────────────────────┤
│  Request Flow:                                                     │
│  ┌──────────────────────────────────────────────────────┐          │
│  │ 1. Express Middleware Stack                         │          │
│  │    ├─ Morgan (logging)                              │          │
│  │    ├─ Helmet (security headers)                     │          │
│  │    ├─ CORS (cross-origin)                           │          │
│  │    ├─ Body Parser (JSON)                            │          │
│  │    └─ Custom Middleware                             │          │
│  ├──────────────────────────────────────────────────────┤          │
│  │ 2. Route Matching                                    │          │
│  │    ├─ /auth/*                                       │          │
│  │    ├─ /cases/*                                      │          │
│  │    ├─ /documents/*                                  │          │
│  │    ├─ /comments/*                                   │          │
│  │    ├─ /audit-logs/*                                 │          │
│  │    └─ /dashboard/*                                  │          │
│  ├──────────────────────────────────────────────────────┤          │
│  │ 3. Authentication & Authorization                   │          │
│  │    ├─ authMiddleware (JWT verification)             │          │
│  │    └─ roleMiddleware (role checking)                │          │
│  ├──────────────────────────────────────────────────────┤          │
│  │ 4. Validation                                        │          │
│  │    ├─ authValidator                                 │          │
│  │    ├─ caseValidator                                 │          │
│  │    ├─ documentValidator                             │          │
│  │    └─ commentValidator                              │          │
│  ├──────────────────────────────────────────────────────┤          │
│  │ 5. Controllers (Request Handlers)                    │          │
│  │    ├─ authController                                │          │
│  │    ├─ caseController                                │          │
│  │    ├─ documentController                            │          │
│  │    ├─ commentController                             │          │
│  │    └─ dashboardController                           │          │
│  ├──────────────────────────────────────────────────────┤          │
│  │ 6. Services (Business Logic)                         │          │
│  │    ├─ authService                                   │          │
│  │    ├─ caseService                                   │          │
│  │    ├─ auditService                                  │          │
│  │    └─ dashboardService                              │          │
│  ├──────────────────────────────────────────────────────┤          │
│  │ 7. Error Handling                                    │          │
│  │    └─ errorMiddleware (centralized)                 │          │
│  └──────────────────────────────────────────────────────┘          │
└─────────────────────┬──────────────────────────────────────────────┘
                      │ Mongoose ODM
                      ↓
┌────────────────────────────────────────────────────────────────────┐
│                    MongoDB Database                                │
│                     (MongoDB Atlas)                                │
├────────────────────────────────────────────────────────────────────┤
│  Collections:                                                      │
│  ├─ users           (Manager, Agent accounts)                     │
│  ├─ cases           (Case data and metadata)                      │
│  ├─ documents       (File metadata)                               │
│  ├─ comments        (Case comments)                               │
│  └─ auditlogs       (Status change history)                       │
└────────────────────────────────────────────────────────────────────┘

        Additional Storage (Backend File System)
                      ↓
                  /backend/uploads/
              (Local file storage for documents)
```

## Data Flow

### Login Flow
```
User Input (Email, Password)
         ↓
[Frontend] Login Component
         ↓
authService.login(email, password)
         ↓
POST /api/auth/login
         ↓
[Backend] authController.login()
         ↓
authService.verifyCredentials()
         ↓
Mongoose: User.findOne({ email })
         ↓
bcryptjs.compare(password, hashedPassword)
         ↓
Success → Generate JWT Token
         ↓
Response: { token, user }
         ↓
[Frontend] Store token in localStorage
         ↓
Set AuthContext
         ↓
Redirect to Dashboard
```

### Case Creation Flow (Manager)
```
Manager Input (Client, Subject, Type, Due Date)
         ↓
[Frontend] CreateCase Component + CaseForm
         ↓
React Hook Form + Zod validation
         ↓
caseService.createCase(data)
         ↓
POST /api/cases
         ↓
Header: Authorization: Bearer <JWT>
         ↓
[Backend] authMiddleware
         ↓
Verify JWT Token & Extract User
         ↓
[Backend] roleMiddleware (Manager only)
         ↓
Check user.role === "manager"
         ↓
[Backend] caseValidator
         ↓
Validate clientName, subjectName, caseType, dueDate
         ↓
[Backend] caseController.createCase()
         ↓
[Backend] caseService.createCase(data, managerId)
         ↓
Mongoose: Case.create({ ...data, status: "New", createdBy: managerId })
         ↓
Response: { case }
         ↓
[Frontend] Show success toast
         ↓
Redirect to Case Details
```

### Case Status Transition Flow
```
Agent Clicks "Start Case" Button
         ↓
[Frontend] CaseActions Component
         ↓
Show Confirmation Dialog
         ↓
User Confirms
         ↓
caseService.updateStatus(caseId, "In Progress")
         ↓
PATCH /api/cases/:id/status
         ↓
Body: { status: "In Progress" }
         ↓
Header: Authorization: Bearer <JWT>
         ↓
[Backend] authMiddleware
         ↓
[Backend] roleMiddleware (No specific role check needed)
         ↓
[Backend] caseValidator
         ↓
[Backend] caseController.updateStatus()
         ↓
[Backend] Check case.assignedTo === userId (only for agents)
         ↓
[Backend] statusTransitions.isValidTransition(currentStatus, newStatus, userRole)
         ↓
Invalid? → Return 400 Bad Request
Valid? → Continue
         ↓
[Backend] Case.findByIdAndUpdate({ status: newStatus })
         ↓
[Backend] auditService.createAuditLog(caseId, userId, fromStatus, toStatus)
         ↓
Mongoose: AuditLog.create({ caseId, changedBy: userId, fromStatus, toStatus, ... })
         ↓
Response: { case, auditLog }
         ↓
[Frontend] Update case details
         ↓
Show success toast
```

### Document Upload Flow
```
Agent Selects File
         ↓
[Frontend] DocumentUpload Component
         ↓
Validate: File type (PDF, JPG, PNG, WEBP)
         ↓
Validate: File size < 10MB
         ↓
POST /api/cases/:id/documents (multipart/form-data)
         ↓
Body: FormData with file
         ↓
Header: Authorization: Bearer <JWT>
         ↓
[Backend] authMiddleware
         ↓
[Backend] uploadMiddleware (Multer)
         ↓
Validate: MIME type
         ↓
Validate: File size
         ↓
Save to: backend/uploads/<timestamp>-<filename>
         ↓
[Backend] documentController.uploadDocument()
         ↓
[Backend] Check case.assignedTo === userId (agent can only upload to own cases)
         ↓
Mongoose: Document.create({ caseId, uploadedBy, originalName, fileName, ... })
         ↓
Response: { document }
         ↓
[Frontend] Add document to list
         ↓
Show success toast
```

### Submission Validation Flow
```
Agent Clicks "Submit Case" Button
         ↓
[Frontend] CaseActions Component
         ↓
caseService.getDocuments(caseId)
         ↓
GET /api/cases/:id/documents
         ↓
[Backend] Return documents array
         ↓
[Frontend] Check documents.length >= 1
         ↓
No documents? → Show error "Please upload at least one document"
         ↓
Has documents? → Show confirmation dialog
         ↓
User Confirms
         ↓
caseService.updateStatus(caseId, "Submitted")
         ↓
[Backend] Additional check: Verify documents exist before status change
         ↓
Status updated to "Submitted"
         ↓
Audit log created
```

## Database Schema

### User Model
```javascript
{
  name: String,                          // "Demo Manager"
  email: String (unique, indexed),       // "manager@example.com"
  password: String (hashed),             // bcryptjs hash
  role: String (enum),                   // "manager" or "agent"
  isActive: Boolean,                     // true
  createdAt: Date (auto),                // 2026-08-19T10:00:00Z
  updatedAt: Date (auto)                 // 2026-08-19T10:00:00Z
}
```

**Indexes:** email, role

### Case Model
```javascript
{
  clientName: String (indexed),          // "ABC Corporation"
  subjectName: String (indexed),         // "John Doe"
  caseType: String,                      // "Document Verification"
  dueDate: Date (indexed),               // 2026-08-30T00:00:00Z
  status: String (enum, indexed),        // "New", "Assigned", "In Progress", "Submitted", "Cleared", "Discrepant"
  assignedTo: ObjectId (ref User, indexed), // ID of assigned agent
  createdBy: ObjectId (ref User, indexed), // ID of creating manager
  createdAt: Date (indexed, auto),       // 2026-08-19T10:00:00Z
  updatedAt: Date (indexed, auto)        // 2026-08-19T10:00:00Z
}
```

**Indexes:** status, assignedTo, clientName, subjectName, createdAt, dueDate, createdBy

### Document Model
```javascript
{
  caseId: ObjectId (ref Case, indexed),  // Links to case
  uploadedBy: ObjectId (ref User),       // Agent who uploaded
  originalName: String,                  // "document.pdf"
  fileName: String,                      // "1692450000000-document.pdf"
  filePath: String,                      // "uploads/1692450000000-document.pdf"
  mimeType: String,                      // "application/pdf"
  fileSize: Number,                      // 102400
  createdAt: Date (indexed, auto)        // 2026-08-19T10:20:00Z
}
```

**Indexes:** caseId

### Comment Model
```javascript
{
  caseId: ObjectId (ref Case, indexed),  // Links to case
  userId: ObjectId (ref User),           // Comment author
  message: String,                       // "Need additional proof of address"
  createdAt: Date (indexed, auto),       // 2026-08-19T10:15:00Z
  updatedAt: Date (indexed, auto)        // 2026-08-19T10:15:00Z
}
```

**Indexes:** caseId, createdAt

### AuditLog Model
```javascript
{
  caseId: ObjectId (ref Case, indexed),  // Links to case
  changedBy: ObjectId (ref User),        // Who made the change
  fromStatus: String,                    // "New"
  toStatus: String,                      // "Assigned"
  action: String,                        // "Case assigned to Demo Agent"
  createdAt: Date (indexed, auto)        // 2026-08-19T10:05:00Z
}
```

**Indexes:** caseId, createdAt

## Authentication & Authorization

### JWT Token Structure
```javascript
// Header
{
  alg: "HS256",
  typ: "JWT"
}

// Payload
{
  id: "60d5ec49c1234567890abcde",  // User ID
  email: "manager@example.com",
  role: "manager",
  iat: 1692450000,                 // Issued at
  exp: 1693055000                  // Expires in 7 days
}

// Signature
HMACSHA256(
  base64UrlEncode(header) + "." + base64UrlEncode(payload),
  JWT_SECRET
)
```

### Authorization Flow

#### Manager Permissions
- ✅ Create cases (POST /api/cases)
- ✅ View all cases (GET /api/cases)
- ✅ Assign cases (PATCH /api/cases/:id/assign)
- ✅ Clear submitted cases (PATCH /api/cases/:id/status → Cleared)
- ✅ Mark cases discrepant (PATCH /api/cases/:id/status → Discrepant)
- ✅ View all cases' documents, comments, audit logs
- ❌ Upload documents
- ❌ Start cases or submit cases

#### Agent Permissions
- ✅ View assigned cases only
- ✅ Start cases (Assigned → In Progress)
- ✅ Submit cases (In Progress → Submitted)
- ✅ Upload documents to own cases
- ✅ Add comments to own cases
- ✅ View own cases' documents, comments, audit logs
- ❌ Create or assign cases
- ❌ View other agents' cases
- ❌ Clear or mark cases discrepant
- ❌ Modify cases after submission

### Authorization Enforcement

```javascript
// Example: Update Case Status
router.patch('/cases/:id/status', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const userId = req.user.id;
  const userRole = req.user.role;
  
  // Step 1: Get current case
  const caseDoc = await Case.findById(id);
  
  // Step 2: Check authorization
  if (userRole === 'agent') {
    // Agent can only update own cases
    if (caseDoc.assignedTo.toString() !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
  }
  
  // Step 3: Validate transition
  const isValidTransition = isValidStatusTransition(
    caseDoc.status,
    status,
    userRole
  );
  if (!isValidTransition) {
    return res.status(400).json({ message: 'Invalid status transition' });
  }
  
  // Step 4: Update case
  caseDoc.status = status;
  await caseDoc.save();
  
  // Step 5: Create audit log
  await AuditLog.create({
    caseId: id,
    changedBy: userId,
    fromStatus: caseDoc.previousStatus,
    toStatus: status
  });
  
  return res.status(200).json({ success: true, data: { caseDoc } });
});
```

## Status Transition Rules

Valid transitions and role permissions:

```
New
  ↓ (Manager only) - Assign Case
Assigned
  ↓ (Agent only) - Start Case
In Progress
  ↓ (Agent only) - Submit Case
Submitted
  ├─ (Manager only) → Cleared
  └─ (Manager only) → Discrepant
```

### Implementation
```javascript
const STATUS_TRANSITIONS = {
  New: ['Assigned'],
  Assigned: ['In Progress'],
  'In Progress': ['Submitted'],
  Submitted: ['Cleared', 'Discrepant'],
  Cleared: [],
  Discrepant: []
};

const ROLE_BASED_TRANSITIONS = {
  manager: {
    New: ['Assigned'],
    Submitted: ['Cleared', 'Discrepant']
  },
  agent: {
    Assigned: ['In Progress'],
    'In Progress': ['Submitted']
  }
};

function isValidStatusTransition(currentStatus, newStatus, userRole) {
  // Check if transition exists
  if (!STATUS_TRANSITIONS[currentStatus]?.includes(newStatus)) {
    return false;
  }
  
  // Check if role is allowed
  const allowedTransitions = ROLE_BASED_TRANSITIONS[userRole];
  if (!allowedTransitions[currentStatus]?.includes(newStatus)) {
    return false;
  }
  
  return true;
}
```

## File Upload & Storage

### Upload Process
1. Frontend validates file type and size locally (UX)
2. Frontend sends multipart/form-data POST request
3. Backend Multer middleware intercepts
4. Multer validates MIME type and file size
5. File saved to `backend/uploads/<timestamp>-<originalname>`
6. Metadata stored in MongoDB Document collection
7. Response includes Document object with filePath

### File Access
- Files stored locally: `backend/uploads/`
- Access via download endpoint: `GET /api/documents/:id/download`
- Returns file with correct Content-Type header

### Limitations
- Files not persisted across server restarts if in ephemeral filesystem
- Production should use AWS S3, Cloudinary, or similar
- Documented in README as limitation

## Middleware Chain

Request passes through:
1. **morgan** - Logs request details
2. **helmet** - Adds security headers (CSP, X-Frame-Options, etc.)
3. **cors** - Validates origin against FRONTEND_URL
4. **express.json()** - Parses JSON body
5. **express.urlencoded()** - Parses form data
6. **routes** - Routes to appropriate handler
7. **authMiddleware** - Verifies JWT (if protected route)
8. **roleMiddleware** - Checks user role (if required)
9. **uploadMiddleware** - Handles file upload (if applicable)
10. **validators** - Validates input data
11. **controller** - Processes request
12. **service** - Executes business logic
13. **errorMiddleware** - Catches errors (last)

## Error Handling

### Centralized Error Handling
```javascript
// errorMiddleware.js
app.use((err, req, res, next) => {
  console.error(err);
  
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: Object.values(err.errors).map(e => ({
        field: e.path,
        message: e.message
      }))
    });
  }
  
  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
  
  // Generic error
  return res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});
```

## Scalability Considerations

### Current Implementation (MVP)
- Single-threaded Node.js process
- Local file storage
- JWT stored on client
- In-memory rate limiting (if added)

### Future Improvements
- **Horizontal scaling**: Load balancer + multiple Node processes
- **File storage**: AWS S3 or Cloudinary for distributed storage
- **Caching**: Redis for session management and query caching
- **Database**: Read replicas for scaling read operations
- **Message queue**: RabbitMQ/Kafka for async operations
- **Monitoring**: Application Performance Monitoring (APM) tools
- **API versioning**: Support multiple API versions

## Security Measures

### Implemented
- Password hashing with bcryptjs (salted, 10 rounds)
- JWT authentication for stateless sessions
- Role-based access control (Manager/Agent)
- Input validation (both client and server)
- SQL injection prevention (Mongoose with parameterized queries)
- CORS configured (not *)
- Helmet security headers
- File upload validation (MIME type, size)
- No password in API responses
- No secrets in .env.example or repository

### Recommendations for Production
- HTTPS/SSL only
- Rate limiting per IP/user
- Request size limits
- Audit logging for compliance
- Regular security updates
- Penetration testing
- OWASP Top 10 compliance

## Testing Strategy

### Unit Tests
- Service functions
- Validation functions
- Status transition logic

### Integration Tests
- API endpoints with mock database
- Authentication flow
- Authorization checks
- Error handling

### Test Database
- Separate MongoDB instance for tests
- Cleanup between test runs
- Seed test data

### Coverage Goal
- 70%+ line coverage
- 90%+ coverage for critical paths
- All authorization tests pass

## Deployment Architecture

### Development
```
Local Machine
├─ Frontend: http://localhost:5173
├─ Backend: http://localhost:5000
└─ MongoDB: Local or MongoDB Atlas
```

### Production
```
MongoDB Atlas (Free Tier)
    ↑
Render (Backend)
    ↑
Vercel (Frontend)
    ↓
User Browser
```

---

**Last Updated:** August 19, 2026
