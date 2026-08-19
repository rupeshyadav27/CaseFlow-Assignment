# Frontend - Case Management System UI

React + Vite frontend for the Case Management System.

## Overview

Modern, responsive web interface for case management featuring:
- Role-based dashboards (Manager & Agent)
- Case list with search, filtering, and pagination
- Case details with document management
- File upload with drag-and-drop
- Comments and collaboration
- Status timeline visualization
- Responsive design for mobile, tablet, desktop

## Quick Start

### Prerequisites
- Node.js v16+
- npm or yarn
- Backend API running on http://localhost:5000/api

### Setup

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start development server
npm run dev
```

Frontend runs on `http://localhost:5173`

## Available Scripts

```bash
npm run dev        # Development server with hot reload
npm run build      # Build for production (creates dist/ folder)
npm run preview    # Preview production build locally
npm run lint       # Run ESLint
```

## Environment Variables

See `.env.example`:

```
VITE_API_URL    # Backend API URL (e.g., http://localhost:5000/api)
```

## Project Structure

```
src/
├── assets/              # Static assets
├── components/          # Reusable React components
│   ├── common/         # Shared components
│   │   ├── StatusBadge.jsx
│   │   ├── Pagination.jsx
│   │   ├── LoadingSpinner.jsx
│   │   ├── EmptyState.jsx
│   │   ├── ConfirmationDialog.jsx
│   │   └── ErrorBoundary.jsx
│   ├── layout/         # Navigation and structure
│   │   ├── ManagerLayout.jsx
│   │   ├── AgentLayout.jsx
│   │   ├── Sidebar.jsx
│   │   └── Navbar.jsx
│   ├── cases/          # Case management components
│   │   ├── CaseTable.jsx
│   │   ├── CaseForm.jsx
│   │   ├── CaseInfo.jsx
│   │   ├── CaseActions.jsx
│   │   ├── CaseFilters.jsx
│   │   ├── StatusTimeline.jsx
│   │   └── AssignAgentDialog.jsx
│   ├── documents/      # Document management
│   │   ├── DocumentUpload.jsx
│   │   └── DocumentsList.jsx
│   ├── comments/       # Comments section
│   │   └── CommentSection.jsx
│   └── dashboard/      # Dashboard components
│       └── StatCard.jsx
├── pages/              # Page components (routes)
│   ├── auth/
│   │   └── Login.jsx
│   ├── manager/
│   │   ├── ManagerDashboard.jsx
│   │   ├── CaseList.jsx
│   │   ├── CreateCase.jsx
│   │   └── CaseDetails.jsx
│   └── agent/
│       ├── AgentDashboard.jsx
│       ├── MyCases.jsx
│       └── CaseDetails.jsx
├── routes/             # Route configuration
│   ├── AppRoutes.jsx
│   ├── ProtectedRoute.jsx
│   └── RoleRoute.jsx
├── services/           # API call modules
│   ├── api.js         # Axios instance with interceptors
│   ├── authService.js
│   ├── caseService.js
│   ├── documentService.js
│   └── commentService.js
├── context/            # React Context
│   └── AuthContext.jsx
├── utils/              # Utility functions
│   ├── formatters.js   # Date and text formatting
│   └── validationSchemas.js  # Zod validation schemas
├── constants/          # Constants and enums
│   └── index.js
├── App.jsx            # Main app component
├── main.jsx           # Entry point
├── index.css          # Global styles
└── tailwind.config.js # Tailwind configuration
```

## Key Components

### Layout Components
- `ManagerLayout` - Sidebar, navbar, main content for managers
- `AgentLayout` - Simplified layout for agents
- `Sidebar` - Navigation menu with active route highlighting
- `Navbar` - Top bar with user info and logout

### Case Components
- `CaseTable` - Displays cases in table format
- `CaseForm` - Form for creating cases
- `CaseInfo` - Displays case details
- `CaseActions` - Action buttons (start, submit, clear, etc.)
- `CaseFilters` - Search, status, and agent filters
- `StatusTimeline` - Visual timeline of case progression
- `AssignAgentDialog` - Modal for assigning cases to agents

### Document Components
- `DocumentUpload` - Drag-and-drop file upload
- `DocumentsList` - List of uploaded documents with download links

### Common Components
- `StatusBadge` - Color-coded status indicator
- `Pagination` - Page navigation controls
- `LoadingSpinner` - Loading indicator
- `EmptyState` - Message when no data available
- `ConfirmationDialog` - Confirmation modal for actions
- `ErrorBoundary` - Catches component errors

## Authentication Flow

1. User enters email and password on Login page
2. Frontend calls `POST /api/auth/login`
3. Backend returns JWT token and user info
4. Token stored in localStorage
5. Axios interceptor automatically adds `Authorization: Bearer <token>` header
6. If 401 response, user logged out and redirected to login
7. Protected routes check AuthContext and redirect if not authenticated

## Services

### api.js
Centralized Axios instance with:
- Base URL from environment variable
- Authorization header interceptor
- Error handling interceptor
- 401/403/500 handling

### authService.js
- `login(email, password)` - User login
- `logout()` - Logout and clear token
- `getMe()` - Get current user

### caseService.js
- `getCases(params)` - List cases with filters
- `getCaseById(id)` - Get case details
- `createCase(data)` - Create new case
- `updateStatus(id, status)` - Change case status
- `assignCase(id, agentId)` - Assign to agent
- `getAuditLogs(id)` - Get status history

### documentService.js
- `uploadDocument(caseId, file)` - Upload file
- `getDocuments(caseId)` - List documents
- `downloadDocument(id)` - Download file
- `deleteDocument(id)` - Delete document

### commentService.js
- `addComment(caseId, message)` - Add comment
- `getComments(caseId)` - List comments

## Form Validation

Using React Hook Form + Zod:

```javascript
// Example validation schema
const caseSchema = z.object({
  clientName: z.string().min(2, "Client name required"),
  subjectName: z.string().min(2, "Subject name required"),
  caseType: z.string().min(1, "Case type required"),
  dueDate: z.string().refine(date => new Date(date) > new Date(), "Due date must be in future")
});

// Usage in component
const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(caseSchema)
});
```

## Styling with Tailwind CSS

Tailwind utility classes used throughout:
- Responsive breakpoints: `md:`, `lg:`, `xl:`
- Flexbox and grid layouts
- Color palette for status badges
- Spacing and typography scales

## State Management

### AuthContext
Manages global authentication state:
- `user` - Current user object
- `token` - JWT token
- `isAuthenticated` - Boolean flag
- `login(email, password)` - Login function
- `logout()` - Logout function
- `checkAuth()` - Verify token on app load

### Local Component State
Using React hooks:
- `useState` - Component state
- `useEffect` - Side effects (API calls)
- `useReducer` - Complex state logic (optional)

## Routing

### Public Routes
- `/login` - Login page

### Protected Routes (require authentication)
- `/manager/*` - Manager-only pages
- `/agent/*` - Agent-only pages

### Manager Routes
- `/manager/dashboard` - Dashboard with statistics
- `/manager/cases` - Case list with filters
- `/manager/cases/create` - Create case form
- `/manager/cases/:id` - Case details with actions

### Agent Routes
- `/agent/dashboard` - Dashboard with their statistics
- `/agent/cases` - Their assigned cases
- `/agent/cases/:id` - Case details with workflow actions

## Error Handling

All API errors caught by Axios interceptor:
- `401` - Logout and redirect to login
- `403` - Show error toast "Not authorized"
- `400` - Show validation error messages
- `500` - Show generic error toast

## Loading & Empty States

- `LoadingSpinner` shown during API calls
- `EmptyState` component for no data
- Form buttons disabled during submission
- Toast notifications for success/error messages

## Responsive Design

Mobile-first approach:
- Base styles for mobile
- `md:` for tablet
- `lg:`, `xl:` for desktop
- Table scrolls horizontally on mobile
- Sidebar collapses to hamburger menu on mobile
- Touch-friendly button sizes

## Build for Production

```bash
npm run build
```

Creates optimized production build in `dist/` folder:
- Minified JavaScript and CSS
- Optimized assets
- Source maps for debugging
- Ready for deployment to Vercel/Netlify

## Deployment

See [docs/deployment.md](../docs/deployment.md) for:
- Vercel deployment steps
- Netlify deployment steps
- Environment variable configuration
- Custom domain setup

## Testing (Optional)

Can add testing with:
- `@testing-library/react` - React component testing
- `vitest` - Fast unit testing
- `cypress` - E2E testing

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance Optimization

- Code splitting with React.lazy
- Image optimization
- API request debouncing (300ms for search)
- Memoization with React.memo (where needed)
- Virtual scrolling for large lists (if needed)

## Dependencies

### Production
- `react` - UI library
- `react-dom` - React DOM rendering
- `react-router-dom` - Client-side routing
- `axios` - HTTP client
- `react-hook-form` - Form state management
- `zod` - Schema validation
- `@hookform/resolvers` - Form validation resolver
- `lucide-react` - Icons
- `react-toastify` - Toast notifications
- `tailwindcss` - CSS utility framework

### Development
- `vite` - Build tool
- `@vitejs/plugin-react` - React plugin for Vite
- `tailwindcss` - CSS framework
- `postcss` - CSS processing
- `autoprefixer` - Vendor prefixes
- `eslint` - Code linting

## Code Style

- ES6+ JavaScript
- Functional components with hooks
- Descriptive component names
- Reusable components
- Service-based API calls
- Consistent naming conventions

## Troubleshooting

### API Connection Error
- Verify backend is running on http://localhost:5000
- Check VITE_API_URL in .env
- Check browser console for network errors

### 401 Unauthorized
- JWT token expired (login again)
- Token not properly stored in localStorage
- Check browser DevTools → Application → localStorage

### 403 Forbidden
- User doesn't have permission for that operation
- Manager trying to access agent-only endpoint
- Agent trying to access another agent's case

### File Upload Not Working
- Verify backend is accepting files
- Check file size < 10MB
- Confirm file type is supported
- Check browser console for upload errors

## License

MIT
