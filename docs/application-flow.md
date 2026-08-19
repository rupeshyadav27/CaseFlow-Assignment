# Case Management Application Flow

This document explains how the Case Management application works from startup through daily case processing.

## 1. System Overview

The application has two separate applications:

```mermaid
flowchart LR
  Browser[React Frontend :5173] -->|Axios HTTP requests| API[Express Backend :5000]
  API --> Mongo[(MongoDB)]
  API --> Files[Local uploads directory]
```

- The frontend provides the user interface and stores the JWT locally.
- The backend owns authentication, authorization, validation, workflow rules, and data access.
- MongoDB stores users, cases, documents, comments, and audit logs.
- Uploaded files are stored in `backend/uploads/` during development.

## 2. First-Time Setup Flow

Before using the application, configure the backend environment and install dependencies.

```text
backend/.env
    |
    +--> MONGODB_URI connects the backend to MongoDB
    +--> JWT_SECRET signs authentication tokens
    +--> FRONTEND_URL allows browser requests from the frontend

npm install in backend and frontend
    |
    +--> Start backend: npm start
    +--> Start frontend: npm run dev
```

The backend starts in this order:

1. `src/server.js` loads environment variables.
2. MongoDB connection is opened using `MONGODB_URI`.
3. Express starts listening on `PORT` (normally `5000`).
4. API routes become available under `/api`.
5. The health endpoint becomes available at `GET /api/health`.

## 3. Database Seed Flow

Registration is not public. Users are created by an administrator or by the seed script.

Run the seed script from the `backend` directory:

```bash
npm run seed
```

The seed process is:

```mermaid
flowchart TD
  Start[Run npm run seed] --> Env[Load backend .env]
  Env --> Connect[Connect to MongoDB]
  Connect --> Existing{Users already exist?}
  Existing -->|Yes| Stop[Stop without changes]
  Existing -->|No| Users[Create manager and agents]
  Users --> Cases[Create sample cases]
  Cases --> Comments[Create sample comments]
  Comments --> Done[Exit successfully]
```

Seed credentials:

| Role | Email | Password |
|---|---|---|
| Manager | `manager@example.com` | `Manager@123` |
| Agent | `agent@example.com` | `Agent@123` |
| Agent | `bob@example.com` | `Agent@123` |

The script creates three users, three sample cases, and two sample comments. It does not seed duplicate data once at least one user already exists.

## 4. Login Flow

```mermaid
sequenceDiagram
  participant User
  participant Browser
  participant API
  participant DB

  User->>Browser: Enter email and password
  Browser->>API: POST /api/auth/login
  API->>DB: Find active user by email
  API->>DB: Compare password hash
  DB-->>API: Valid user
  API-->>Browser: JWT and user profile
  Browser->>Browser: Store token and user in localStorage
  Browser->>API: GET /api/auth/me with Bearer token
  API-->>Browser: Confirm current user
  Browser-->>User: Show protected workspace
```

Important details:

1. Passwords are hashed before being stored by the `User` model.
2. The password field is excluded from normal user queries.
3. Inactive users cannot log in.
4. The JWT contains the user ID and role.
5. The frontend stores the token under `caseflow_token`.
6. Axios adds `Authorization: Bearer <token>` to protected requests.
7. `ProtectedRoute` redirects unauthenticated users to `/login`.

## 5. Role-Based Access

### Manager

Managers can:

- View all cases.
- Create cases.
- Assign new cases to agents.
- Move `New` cases to `Assigned` through assignment.
- Resolve submitted cases as `Cleared` or `Discrepant`.
- View case documents, comments, and audit logs.

### Agent

Agents can:

- View cases assigned to them.
- Move `Assigned` cases to `In Progress`.
- Upload supporting documents to their assigned cases.
- Move `In Progress` cases to `Submitted`.
- Add comments to accessible cases.
- View documents, comments, and audit logs for accessible cases.

Authorization is enforced by backend middleware and services. Frontend controls only affect the interface and are not the security boundary.

## 6. Case Creation and Assignment Flow

```mermaid
flowchart TD
  Manager[Manager creates case] --> New[Status: New]
  New --> Assign[Manager assigns an agent]
  Assign --> Assigned[Status: Assigned]
  Assigned --> Agent[Assigned agent opens case]
  Agent --> Progress[Status: In Progress]
```

Case creation uses:

```text
POST /api/cases
```

Required values:

- `clientName`
- `subjectName`
- `caseType`
- `dueDate`

Assignment uses:

```text
PATCH /api/cases/:id/assign
```

The backend verifies that:

- The requester is a manager.
- The case exists.
- The case is still `New`.
- The selected user exists and has the `agent` role.

## 7. Case Processing Flow

The valid workflow is:

```text
New
  --> Assigned
  --> In Progress
  --> Submitted
       +--> Cleared
       +--> Discrepant
```

Allowed transitions are role-specific:

| Current status | Next status | Who performs it |
|---|---|---|
| `New` | `Assigned` | Manager through assignment |
| `Assigned` | `In Progress` | Assigned agent |
| `In Progress` | `Submitted` | Assigned agent |
| `Submitted` | `Cleared` | Manager |
| `Submitted` | `Discrepant` | Manager |

Every successful status change creates an immutable audit log containing:

- Case ID
- Previous status
- New status
- User who made the change
- Human-readable action
- Creation timestamp

Submitting an `In Progress` case requires at least one uploaded document.

## 8. Document Flow

Documents are uploaded as multipart form data:

```text
POST /api/documents
Fields:
  caseId: case identifier
  file: PDF, JPG, PNG, or WEBP file
```

The backend then:

1. Validates the file type and maximum size.
2. Confirms the case exists.
3. Confirms the requester is the assigned agent.
4. Saves the file in the configured upload directory.
5. Stores file metadata in MongoDB.
6. Returns the document metadata to the frontend.

The maximum file size is 10 MB. A document can be downloaded through `GET /api/documents/:id/download` and deleted by an authorized user.

## 9. Comments Flow

Users add a comment with:

```text
POST /api/comments
{
  "caseId": "case id",
  "message": "Comment text"
}
```

The backend verifies the case exists, validates the message length, stores the author, and returns the populated comment. Comments are retrieved with:

```text
GET /api/comments?caseId=<case id>
```

Comments are paginated and sorted newest first.

## 10. Frontend Page Flow

```text
/login
   |
   +--> Successful login
          |
          +--> / dashboard
                 |
                 +--> /cases case queue
                        |
                        +--> /cases/new manager case creation
                        |
                        +--> /cases/:id case detail and workflow actions
```

The dashboard calls:

```text
GET /api/dashboard/stats
```

Managers receive organization-wide statistics. Agents receive statistics for their assigned cases only.

The case queue calls:

```text
GET /api/cases
```

Managers see all cases. Agents see only cases assigned to their own user ID.

## 11. Error Flow

All asynchronous backend controllers use `asyncHandler`. Errors are passed to centralized error middleware, which returns a consistent response:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email"
    }
  ]
}
```

Common status codes:

- `200`: Successful read or update
- `201`: Successful creation or upload
- `400`: Invalid input or invalid workflow transition
- `401`: Missing, invalid, or expired JWT
- `403`: Authenticated user lacks permission
- `404`: Resource not found
- `409`: Duplicate database value
- `500`: Unexpected server error

## 12. Typical Daily Workflow

1. A manager signs in.
2. The manager creates a case with a due date.
3. The manager assigns the case to an agent.
4. The agent signs in and sees the assigned case.
5. The agent moves it to `In Progress`.
6. The agent uploads required documents and adds notes.
7. The agent submits the case.
8. The manager reviews the submitted case.
9. The manager marks it `Cleared` or `Discrepant`.
10. The audit log preserves each status change for accountability.
