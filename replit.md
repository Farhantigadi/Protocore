# ProctoCore - Proctored Exam SaaS Platform

## Overview

ProctoCore is an enterprise-ready proctored exam SaaS platform designed for organizations, students, and proctors. The system enables secure, monitored exam sessions with video recording, real-time telemetry, and AI-ready proctoring capabilities.

**Core Purpose**: Provide a multi-tenant exam proctoring platform with video recording (currently YouTube for testing, S3-ready for production), real-time monitoring, and extensible AI detection capabilities.

**Key Features**:
- Multi-tenant organization management
- Role-based access control (Students, Proctors, Org Admins, Super Admins)
- Video recording with pluggable storage backend
- Real-time exam session monitoring
- Modular proctor engine for AI-powered violation detection
- Comprehensive audit logging

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Technology Stack

**Backend**:
- Node.js 20+ with TypeScript (ESM modules)
- Express.js for REST API
- PostgreSQL database (test credentials: postgres/8858, database: protocore)
- Drizzle ORM for type-safe database queries
- Knex for migrations

**Frontend**:
- React with TypeScript
- Vite build system
- TailwindCSS + shadcn/ui components
- React Query for data fetching
- Wouter for routing
- Progressive Web App (PWA) capabilities

**Authentication**: JWT-based with access and refresh tokens

### Architectural Pattern

**Clean Layered Architecture**:
```
Controllers → Services → Repositories → Storage/Database
```

This separation ensures:
- Controllers handle HTTP requests/responses
- Services contain business logic
- Repositories abstract data access
- Storage layer provides pluggable backends

### Database Design

**Multi-Tenant Architecture**: All tables include `org_id` for organization isolation. This prevents data leakage between organizations.

**Core Tables**:
- `organizations` - Tenant isolation, webhook configuration
- `users` - Authentication, role-based access
- `exams` - Exam definitions with scheduling and configuration
- `exam_sessions` - Individual student exam attempts with video URLs
- `audit_logs` - Comprehensive event tracking for compliance

**Role Hierarchy**: `student` < `proctor` < `org_admin` < `super_admin`

### Video Storage Abstraction

**Design Decision**: Pluggable storage to support different backends without code changes.

**Interface Contract** (`IVideoStoragePlugin`):
- `uploadChunk()` - Handle chunked video uploads
- `finalizeUpload()` - Assemble chunks and return public URL
- `getPublicLink()` - Retrieve video access URL
- `deleteVideo()` - Remove video from storage

**Current Implementation**: YouTube plugin (mock mode for testing)
**Production Path**: S3 plugin with private bucket access

**Rationale**: MediaRecorder API produces large files. Chunked uploads prevent timeout issues. Abstract interface allows switching storage without changing business logic.

### Proctor Engine Module

**Purpose**: Modular, composable system for analyzing exam session telemetry and detecting violations.

**Design Decision**: Separate module (`server/proctor-engine/`) to enable:
- Independent testing of detection logic
- Easy integration of AI models
- Pluggable detection modules (face detection, gaze tracking, audio analysis)

**Event Contract**:
```typescript
interface ProctorEvent {
  sessionId: string
  timestamp: number
  eventType: ProctorEventType
  data: Record<string, any>
  signature?: string  // For event chain integrity
}
```

**Extension Points**:
- Add new event types without changing core engine
- Plug in AI models for face/liveness/gaze detection
- Configure alerting thresholds per organization
- Chain multiple detectors for comprehensive monitoring

**Current Status**: Skeleton implementation with clear hooks for AI features.

### Security Middleware Stack

**Helmet.js**: Security headers (CSP, HSTS, XSS protection)

**CORS**: Configurable origin whitelist for frontend communication

**Rate Limiting**:
- General API: Prevents abuse
- Auth endpoints: Strict limits (5 req/15min) to prevent brute force
- Video uploads: Resource protection (10 uploads/hour)

**JWT Authentication**:
- Access tokens: Short-lived (configurable expiry)
- Refresh tokens: Long-lived, stored securely
- Token payload includes: userId, orgId, role, username

**Authorization**: Role-based middleware (`requireRole`) checks user permissions before controller execution.

### API Design

**Versioned API**: `/api/v1/*` prefix allows backward-compatible changes.

**Response Format**: Standardized envelope:
```json
{
  "ok": boolean,
  "data": {},
  "error": { "message": "", "code": "", "details": {} },
  "metadata": { "timestamp": "" }
}
```

**Validation**: express-validator middleware chains with automatic error formatting.

### Frontend Architecture

**Component Library**: shadcn/ui (Radix UI primitives + TailwindCSS)

**Design System** (from `design_guidelines.md`):
- Typography: Inter font, clean hierarchy
- Spacing: Consistent 2/4/6/8/12/16 unit system
- Trust signals: Professional design inspired by Linear/Stripe/Notion

**State Management**:
- React Query for server state
- Local component state for UI
- Query client configured for credential-based auth

**Routing**: Wouter (lightweight, React-first routing)

**Build Process**:
- Development: Vite dev server with HMR
- Production: Static build served from Express

### Storage Abstraction Layer

**Design Decision**: In-memory storage (`server/storage.ts`) for rapid development, with clear interface for database migration.

**Interface** (`IStorage`):
- Organization CRUD
- User CRUD with role filtering
- Exam CRUD with organization scoping
- Session CRUD with student/exam relationships
- Audit log append-only operations

**Migration Path**: Swap `MemStorage` implementation with `DatabaseStorage` using Drizzle ORM queries. Business logic remains unchanged.

### Configuration Management

**Environment Variables** (`server/config/index.ts`):
- Database connection (PG_HOST, PG_PORT, PG_USER, PG_PASSWORD, PG_DATABASE)
- JWT secrets (JWT_SECRET, JWT_REFRESH_SECRET)
- YouTube API credentials (testing only)
- CORS origin whitelist
- Rate limiting thresholds

**Security**: Production credentials stored in Replit Secrets, never committed to source control.

### Logging Strategy

**Winston Logger**:
- Structured logging with levels (error, warn, info, http, debug)
- Development: Debug level, colorized console output
- Production: Info level, file-based logging
- Separate error log for critical issues

**Purpose**: Debugging, audit trail, performance monitoring

### Migration Strategy

**Knex Migrations**:
- Schema versioning in `server/migrations/`
- Enum types for role, exam_status, session_status
- Foreign key constraints with cascading deletes
- Automatic timestamps with update triggers

**Drizzle Schema**: Type-safe schema definitions in `shared/schema.ts` used by both backend and frontend for consistent types.

## External Dependencies

### Database
- **PostgreSQL**: Relational database for multi-tenant data
- **Neon Serverless**: PostgreSQL driver for serverless environments
- **Drizzle ORM**: Type-safe ORM for schema and queries
- **Knex**: Migration management

### Authentication & Security
- **jsonwebtoken**: JWT creation and verification
- **bcrypt**: Password hashing (10 salt rounds)
- **helmet**: Security headers middleware
- **cors**: Cross-origin resource sharing
- **express-rate-limit**: API request throttling

### Video Storage (Pluggable)
- **Current**: YouTube Data API v3 (testing mode, unlisted videos)
- **Future**: AWS S3 SDK (private storage, production)

### Frontend UI Framework
- **React**: UI library
- **Radix UI**: Unstyled accessible components (@radix-ui/react-*)
- **TailwindCSS**: Utility-first CSS framework
- **shadcn/ui**: Pre-built component library
- **Wouter**: Client-side routing
- **React Query**: Server state management

### Development Tools
- **Vite**: Frontend build tool and dev server
- **TypeScript**: Type safety across full stack
- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Winston**: Logging framework

### Third-Party Services
- **YouTube**: Video hosting (testing only, requires consent, unlisted visibility)
- **Organization Webhooks**: Custom POST endpoints for event notifications
- **Email Service**: (To be configured) for alerts and notifications

### Important Notes
- YouTube integration is TEST ONLY - production must use private storage (S3)
- All video recording requires explicit user consent
- Webhook URLs stored per organization for custom integrations
- Retention policies must be implemented for GDPR/compliance