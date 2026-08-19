# API Documentation

## Base URL

**Development:** `http://localhost:5000/api`  
**Production:** `https://your-backend.onrender.com/api`

## Authentication

All endpoints (except `/auth/login` and `/health`) require JWT authentication.

### Header Format
```
Authorization: Bearer <JWT_TOKEN>
```

### JWT Token
- Obtained from `/auth/login` endpoint
- Valid for 7 days
- Contains user ID and role
- Should be stored in localStorage (frontend)

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data here
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

## HTTP Status Codes

- `200 OK` - Successful GET/PATCH request
- `201 Created` - Successful POST request
- `400 Bad Request` - Validation error or invalid transition
- `401 Unauthorized` - Missing or invalid JWT token
- `403 Forbidden` - User doesn't have permission
- `404 Not Found` - Resource doesn't exist
- `500 Internal Server Error` - Server error

---

## Endpoints

### Authentication

#### Login
```
POST /auth/login
```

**Description:** Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "manager@example.com",
  "password": "Manager@123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "60d5ec49c1234567890abcde",
      "name": "Demo Manager",
      "email": "manager@example.com",
      "role": "manager"
    }
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Invalid credentials",
  "errors": []
}
```

#### Get Current User
```
GET /auth/me
```

**Authentication:** Required (Bearer token)

**Description:** Get current authenticated user's information.

**Response (200):**
```json
{
  "success": true,
  "message": "User information retrieved",
  "data": {
    "user": {
      "id": "60d5ec49c1234567890abcde",
      "name": "Demo Manager",
      "email": "manager@example.com",
      "role": "manager",
      "isActive": true
    }
  }
}
```

#### Health Check
```
GET /health
```

**Authentication:** Not required

**Description:** Check if API is running.

**Response (200):**
```json
{
  "success": true,
  "message": "API is running"
}
```

---

### Cases

#### List Cases
```
GET /cases?search=john&status=Submitted&agent=123&page=1&limit=10
```

**Authentication:** Required

**Description:** Get list of cases with optional filters. Agents automatically see only their assigned cases.

**Query Parameters:**
| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| search | string | Search by client name, subject name, or case type (optional) | `john` |
| status | string | Filter by case status (optional) | `Submitted` |
| agent | string | Filter by assigned agent ID (Manager only) (optional) | `60d5ec49c...` |
| page | number | Page number (default: 1) | `1` |
| limit | number | Items per page (default: 10) | `10` |

**Response (200):**
```json
{
  "success": true,
  "message": "Cases retrieved successfully",
  "data": {
    "cases": [
      {
        "id": "60d5ec49c1234567890abcde",
        "clientName": "ABC Corporation",
        "subjectName": "John Doe",
        "caseType": "Document Verification",
        "dueDate": "2026-08-30T00:00:00Z",
        "status": "In Progress",
        "assignedTo": {
          "id": "60d5ec49c1234567890abcdf",
          "name": "Demo Agent",
          "email": "agent@example.com"
        },
        "createdBy": {
          "id": "60d5ec49c1234567890abce0",
          "name": "Demo Manager"
        },
        "createdAt": "2026-08-19T10:00:00Z",
        "updatedAt": "2026-08-19T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3
    }
  }
}
```

#### Create Case
```
POST /cases
```

**Authentication:** Required (Manager only)

**Description:** Create a new case. Only managers can create cases.

**Request Body:**
```json
{
  "clientName": "ABC Corporation",
  "subjectName": "John Doe",
  "caseType": "Document Verification",
  "dueDate": "2026-08-30"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Case created successfully",
  "data": {
    "case": {
      "id": "60d5ec49c1234567890abcde",
      "clientName": "ABC Corporation",
      "subjectName": "John Doe",
      "caseType": "Document Verification",
      "dueDate": "2026-08-30T00:00:00Z",
      "status": "New",
      "assignedTo": null,
      "createdBy": "60d5ec49c1234567890abce0",
      "createdAt": "2026-08-19T10:00:00Z",
      "updatedAt": "2026-08-19T10:00:00Z"
    }
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "clientName",
      "message": "Client name is required"
    }
  ]
}
```

#### Get Case Details
```
GET /cases/:id
```

**Authentication:** Required

**Description:** Get detailed information about a case including documents, comments, and audit logs.

**Response (200):**
```json
{
  "success": true,
  "message": "Case retrieved successfully",
  "data": {
    "case": {
      "id": "60d5ec49c1234567890abcde",
      "clientName": "ABC Corporation",
      "subjectName": "John Doe",
      "caseType": "Document Verification",
      "dueDate": "2026-08-30T00:00:00Z",
      "status": "In Progress",
      "assignedTo": {
        "id": "60d5ec49c1234567890abcdf",
        "name": "Demo Agent",
        "email": "agent@example.com"
      },
      "createdBy": {
        "id": "60d5ec49c1234567890abce0",
        "name": "Demo Manager"
      },
      "createdAt": "2026-08-19T10:00:00Z",
      "updatedAt": "2026-08-19T10:30:00Z"
    },
    "documents": [
      {
        "id": "60d5ec49c1234567890abce1",
        "originalName": "document.pdf",
        "fileName": "1692450000000-document.pdf",
        "fileSize": 102400,
        "mimeType": "application/pdf",
        "uploadedBy": {
          "name": "Demo Agent"
        },
        "createdAt": "2026-08-19T10:20:00Z"
      }
    ],
    "comments": [
      {
        "id": "60d5ec49c1234567890abce2",
        "message": "Need additional proof of address",
        "userId": {
          "name": "Demo Manager"
        },
        "createdAt": "2026-08-19T10:15:00Z"
      }
    ],
    "auditLogs": [
      {
        "id": "60d5ec49c1234567890abce3",
        "fromStatus": "New",
        "toStatus": "Assigned",
        "action": "Case assigned to Agent",
        "changedBy": {
          "name": "Demo Manager"
        },
        "createdAt": "2026-08-19T10:05:00Z"
      }
    ]
  }
}
```

#### Update Case Status
```
PATCH /cases/:id/status
```

**Authentication:** Required

**Description:** Update case status. Enforces status transition rules and role permissions.

**Request Body:**
```json
{
  "status": "In Progress"
}
```

**Valid Status Transitions:**
- `New` → `Assigned` (Manager only)
- `Assigned` → `In Progress` (Agent only)
- `In Progress` → `Submitted` (Agent only)
- `Submitted` → `Cleared` (Manager only)
- `Submitted` → `Discrepant` (Manager only)

**Response (200):**
```json
{
  "success": true,
  "message": "Case status updated successfully",
  "data": {
    "case": {
      "id": "60d5ec49c1234567890abcde",
      "status": "In Progress",
      "updatedAt": "2026-08-19T10:30:00Z"
    },
    "auditLog": {
      "id": "60d5ec49c1234567890abce3",
      "fromStatus": "Assigned",
      "toStatus": "In Progress",
      "action": "Case started by Agent",
      "changedBy": "60d5ec49c1234567890abcdf",
      "createdAt": "2026-08-19T10:30:00Z"
    }
  }
}
```

**Error Response (400 - Invalid Transition):**
```json
{
  "success": false,
  "message": "Invalid status transition",
  "errors": []
}
```

**Error Response (403 - Forbidden):**
```json
{
  "success": false,
  "message": "Only managers can clear cases",
  "errors": []
}
```

#### Assign Case
```
PATCH /cases/:id/assign
```

**Authentication:** Required (Manager only)

**Description:** Assign case to an agent. Case must be in "New" status.

**Request Body:**
```json
{
  "agentId": "60d5ec49c1234567890abcdf"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Case assigned successfully",
  "data": {
    "case": {
      "id": "60d5ec49c1234567890abcde",
      "status": "Assigned",
      "assignedTo": {
        "id": "60d5ec49c1234567890abcdf",
        "name": "Demo Agent"
      },
      "updatedAt": "2026-08-19T10:05:00Z"
    },
    "auditLog": {
      "id": "60d5ec49c1234567890abce3",
      "fromStatus": "New",
      "toStatus": "Assigned",
      "action": "Case assigned to Demo Agent",
      "changedBy": "60d5ec49c1234567890abce0",
      "createdAt": "2026-08-19T10:05:00Z"
    }
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Can only assign cases with New status",
  "errors": []
}
```

---

### Documents

#### Get Case Documents
```
GET /cases/:id/documents
```

**Authentication:** Required

**Description:** List all documents uploaded for a case.

**Response (200):**
```json
{
  "success": true,
  "message": "Documents retrieved successfully",
  "data": {
    "documents": [
      {
        "id": "60d5ec49c1234567890abce1",
        "caseId": "60d5ec49c1234567890abcde",
        "originalName": "document.pdf",
        "fileName": "1692450000000-document.pdf",
        "fileSize": 102400,
        "mimeType": "application/pdf",
        "uploadedBy": {
          "id": "60d5ec49c1234567890abcdf",
          "name": "Demo Agent"
        },
        "createdAt": "2026-08-19T10:20:00Z"
      }
    ]
  }
}
```

#### Upload Document
```
POST /cases/:id/documents
```

**Authentication:** Required (Agent assigned to case)

**Description:** Upload supporting document for a case.

**Request:**
- Content-Type: `multipart/form-data`
- Field name: `file`

**Supported File Types:**
- PDF
- JPG / JPEG
- PNG
- WEBP

**Max Size:** 10 MB

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/cases/60d5ec49c1234567890abcde/documents \
  -H "Authorization: Bearer <token>" \
  -F "file=@document.pdf"
```

**Response (201):**
```json
{
  "success": true,
  "message": "Document uploaded successfully",
  "data": {
    "document": {
      "id": "60d5ec49c1234567890abce1",
      "caseId": "60d5ec49c1234567890abcde",
      "originalName": "document.pdf",
      "fileName": "1692450000000-document.pdf",
      "fileSize": 102400,
      "mimeType": "application/pdf",
      "uploadedBy": "60d5ec49c1234567890abcdf",
      "createdAt": "2026-08-19T10:20:00Z"
    }
  }
}
```

**Error Response (400 - Invalid File Type):**
```json
{
  "success": false,
  "message": "Invalid file type",
  "errors": []
}
```

**Error Response (400 - File Too Large):**
```json
{
  "success": false,
  "message": "File size exceeds maximum limit of 10MB",
  "errors": []
}
```

#### Download Document
```
GET /documents/:id/download
```

**Authentication:** Required

**Description:** Download document file.

**Response:**
- Returns file with appropriate Content-Type header
- Status 200 with file content

#### Delete Document
```
DELETE /documents/:id
```

**Authentication:** Required (Agent or Manager)

**Description:** Delete a document.

**Response (200):**
```json
{
  "success": true,
  "message": "Document deleted successfully",
  "data": {}
}
```

---

### Comments

#### Add Comment
```
POST /cases/:id/comments
```

**Authentication:** Required

**Description:** Add comment/note to a case.

**Request Body:**
```json
{
  "message": "Please provide additional proof of address"
}
```

**Validation:**
- Message required (non-empty)
- Min length: 1 character
- Max length: 1000 characters

**Response (201):**
```json
{
  "success": true,
  "message": "Comment added successfully",
  "data": {
    "comment": {
      "id": "60d5ec49c1234567890abce2",
      "caseId": "60d5ec49c1234567890abcde",
      "userId": "60d5ec49c1234567890abce0",
      "message": "Please provide additional proof of address",
      "createdAt": "2026-08-19T10:15:00Z",
      "updatedAt": "2026-08-19T10:15:00Z"
    }
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "message",
      "message": "Message is required"
    }
  ]
}
```

#### Get Case Comments
```
GET /cases/:id/comments
```

**Authentication:** Required

**Description:** Get all comments for a case.

**Response (200):**
```json
{
  "success": true,
  "message": "Comments retrieved successfully",
  "data": {
    "comments": [
      {
        "id": "60d5ec49c1234567890abce2",
        "caseId": "60d5ec49c1234567890abcde",
        "userId": {
          "id": "60d5ec49c1234567890abce0",
          "name": "Demo Manager",
          "email": "manager@example.com"
        },
        "message": "Please provide additional proof of address",
        "createdAt": "2026-08-19T10:15:00Z",
        "updatedAt": "2026-08-19T10:15:00Z"
      }
    ]
  }
}
```

---

### Audit Logs

#### Get Case Audit Logs
```
GET /cases/:id/audit-logs
```

**Authentication:** Required

**Description:** Get complete audit trail of case status changes.

**Response (200):**
```json
{
  "success": true,
  "message": "Audit logs retrieved successfully",
  "data": {
    "auditLogs": [
      {
        "id": "60d5ec49c1234567890abce3",
        "caseId": "60d5ec49c1234567890abcde",
        "fromStatus": "New",
        "toStatus": "Assigned",
        "action": "Case assigned to Demo Agent",
        "changedBy": {
          "id": "60d5ec49c1234567890abce0",
          "name": "Demo Manager",
          "email": "manager@example.com"
        },
        "createdAt": "2026-08-19T10:05:00Z"
      },
      {
        "id": "60d5ec49c1234567890abce4",
        "caseId": "60d5ec49c1234567890abcde",
        "fromStatus": "Assigned",
        "toStatus": "In Progress",
        "action": "Case started by Demo Agent",
        "changedBy": {
          "id": "60d5ec49c1234567890abcdf",
          "name": "Demo Agent",
          "email": "agent@example.com"
        },
        "createdAt": "2026-08-19T10:20:00Z"
      }
    ]
  }
}
```

---

### Dashboard

#### Get Dashboard Statistics
```
GET /dashboard/stats
```

**Authentication:** Required

**Description:** Get case statistics. Managers see all cases, agents see only their cases.

**Response (200):**
```json
{
  "success": true,
  "message": "Dashboard statistics retrieved",
  "data": {
    "stats": {
      "total": 12,
      "new": 2,
      "assigned": 3,
      "inProgress": 4,
      "submitted": 2,
      "cleared": 1,
      "discrepant": 1
    }
  }
}
```

---

## Error Handling

### Common Error Codes

| Code | Status | Message | Cause |
|------|--------|---------|-------|
| 400 | Bad Request | Validation failed | Invalid input data |
| 400 | Bad Request | Invalid status transition | Unauthorized status change |
| 401 | Unauthorized | Invalid token | Missing or expired JWT |
| 403 | Forbidden | Only managers can create cases | Role permission denied |
| 404 | Not Found | Case not found | Resource doesn't exist |
| 500 | Server Error | Internal server error | Unexpected error |

### Example Error Response
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Email must be valid"
    },
    {
      "field": "password",
      "message": "Password must be at least 6 characters"
    }
  ]
}
```

---

## Rate Limiting

Currently no rate limiting implemented. May be added in production.

## Pagination

Paginated endpoints use consistent format:

```json
{
  "pagination": {
    "page": 1,           // Current page number
    "limit": 10,         // Items per page
    "total": 25,         // Total number of items
    "totalPages": 3      // Total number of pages
  }
}
```

**Default values:**
- `limit`: 10 items per page
- Supported values: 10, 20, 50

---

## Testing with Postman

A Postman collection is provided in `postman/Case-Management-API.json`.

### Import Steps:
1. Open Postman
2. Click "Import"
3. Select the JSON file
4. All endpoints will be available with request/response examples

### Environment Setup:
- Set `base_url` = `http://localhost:5000/api`
- Set `token` = JWT token from login response
- Postman will use `{{token}}` in Authorization headers

---

## Versioning

Current API version: `1.0`

Future breaking changes will increment version (e.g., `/api/v2/`)

---

**Last Updated:** August 19, 2026
