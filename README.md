# ProctoCore Backend API

Enterprise-ready proctored exam SaaS backend with clean layered architecture, PostgreSQL database, JWT authentication, and pluggable video storage.

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                       Frontend (React PWA)                       │
│                     MediaRecorder + Telemetry                   │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Express API Server                           │
├─────────────────────────────────────────────────────────────────┤
│  Security Layer: Helmet, CORS, Rate Limiting, JWT Auth         │
├─────────────────────────────────────────────────────────────────┤
│  Controllers ───> Services ───> Repositories ───> Models       │
├─────────────────────────────────────────────────────────────────┤
│                  Pluggable Video Storage                         │
│         (YouTube for testing, S3-ready for production)          │
├─────────────────────────────────────────────────────────────────┤
│                    Proctor Engine Module                         │
│           (Event processing, AI hooks, alerting)                │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                   PostgreSQL Database                            │
│  Organizations, Users, Exams, Sessions, Audit Logs              │
└─────────────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start on Replit

### 1. Set Environment Variables

**⚠️ SECURITY WARNING**: Never commit real credentials to source control!

In Replit, go to the **Secrets** tab (lock icon on left sidebar) and add:

```bash
# Required Database Configuration
PG_HOST=localhost
PG_PORT=5432
PG_USER=postgres
PG_PASSWORD=8858
PG_DATABASE=protocore

# Required JWT Secrets (generate secure random strings!)
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-chars

# Optional - YouTube API (for testing video storage)
YOUTUBE_API_KEY=your-youtube-api-key
YOUTUBE_CLIENT_ID=your-youtube-client-id
YOUTUBE_CLIENT_SECRET=your-youtube-client-secret

# Optional - AWS S3 (for production video storage)
# AWS_REGION=us-east-1
# AWS_ACCESS_KEY_ID=your-aws-key
# AWS_SECRET_ACCESS_KEY=your-aws-secret
# S3_BUCKET_NAME=your-bucket
```

### 2. Create PostgreSQL Database

On Replit, create a PostgreSQL database or use your existing one:

1. Click the **Database** icon in the left sidebar
2. Select **PostgreSQL**
3. Database name: `protocore`
4. Note the connection details and add them to Secrets

### 3. Run Database Migrations

```bash
tsx server/scripts/migrate.ts
```

This will create all necessary tables:
- `organizations` - Multi-tenant organization management
- `users` - User accounts with RBAC
- `exams` - Exam definitions and scheduling
- `exam_sessions` - Student exam attempts
- `audit_logs` - Immutable event audit trail

### 4. Start the Development Server

Click the **Run** button in Replit, or manually:

```bash
npm run dev
```

The server will start on port **5000** (http://0.0.0.0:5000)

### 5. Test the Health Endpoint

```bash
curl http://localhost:5000/api/v1/health
```

Expected response:
```json
{
  "ok": true,
  "data": {
    "ok": true,
    "env": "development",
    "timestamp": "2024-01-01T12:00:00.000Z",
    "service": "ProctoCore API",
    "version": "1.0.0"
  }
}
```

### 6. Test Video Upload Plugin

```bash
curl -X POST http://localhost:5000/api/v1/video/test-upload \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "test-123"}'
```

Expected response (mocked):
```json
{
  "ok": true,
  "data": {
    "ok": true,
    "sessionId": "test-123",
    "publicUrl": "https://youtu.be/MOCK-test-123-...",
    "message": "Test upload successful (using mocked YouTube plugin)"
  }
}
```

## 📁 Project Structure

```
ProctoCore/
├── server/
│   ├── config/              # Environment configuration
│   │   └── index.ts         # Typed config from env vars
│   ├── controllers/         # Request handlers (thin layer)
│   │   ├── health.controller.ts
│   │   ├── auth.controller.ts
│   │   └── video.controller.ts
│   ├── services/            # Business logic layer
│   │   ├── auth.service.ts
│   │   └── videoStorage/
│   │       ├── index.ts     # VideoStorageService interface
│   │       └── youtube.plugin.ts  # YouTube implementation (mocked)
│   ├── repositories/        # Data access layer
│   │   └── user.repository.ts
│   ├── models/              # Domain models and business rules
│   │   └── user.model.ts
│   ├── middlewares/         # Express middleware
│   │   ├── auth.middleware.ts     # JWT verification
│   │   ├── errorHandler.ts        # Centralized error handling
│   │   ├── rateLimiter.ts         # Rate limiting configs
│   │   └── security.ts            # Helmet + CORS
│   ├── utils/               # Utility functions
│   │   ├── logger.ts              # Winston logger
│   │   ├── responseFormatter.ts   # Standardized API responses
│   │   └── validator.ts           # express-validator helpers
│   ├── db/                  # Database configuration
│   │   └── connection.ts          # Knex connection pool
│   ├── migrations/          # Database migrations
│   │   └── 20240101000001_create_initial_tables.ts
│   ├── proctor-engine/      # Proctoring module (future AI)
│   │   ├── README.md              # Architecture documentation
│   │   └── index.ts               # Event processing engine
│   ├── scripts/             # Utility scripts
│   │   └── migrate.ts             # Migration runner
│   ├── app.ts               # Express app configuration
│   ├── routes.ts            # API route definitions
│   └── storage.ts           # In-memory storage (for testing)
├── shared/
│   └── schema.ts            # Shared TypeScript types (Drizzle schemas)
├── .env.example             # Example environment variables
├── knexfile.ts              # Knex migration configuration
├── .eslintrc.json           # ESLint configuration
├── .prettierrc.json         # Prettier configuration
└── README.md                # This file
```

## 🔐 API Endpoints

### Health Check

#### `GET /api/v1/health`
Basic health check

**Response:**
```json
{
  "ok": true,
  "env": "development",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

#### `GET /api/v1/health/detailed`
Detailed health including database connectivity

### Authentication (Stub)

#### `POST /api/v1/auth/register`
Register a new user

**Body:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securepassword123",
  "orgId": "org-uuid",
  "role": "student"
}
```

#### `POST /api/v1/auth/login`
Login and get tokens

**Body:**
```json
{
  "username": "john_doe",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "ok": true,
  "data": {
    "user": { "id": "...", "username": "john_doe", ... },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

#### `POST /api/v1/auth/refresh`
Refresh access token

**Body:**
```json
{
  "refreshToken": "eyJhbGc..."
}
```

#### `GET /api/v1/auth/me`
Get current user (requires authentication)

**Headers:**
```
Authorization: Bearer <access_token>
```

### Video Storage

#### `POST /api/v1/video/test-upload`
Test video upload endpoint (no auth required)

**Body:**
```json
{
  "sessionId": "test-session-123"
}
```

#### `POST /api/v1/video/upload-chunk`
Upload video chunk (requires authentication)

**Headers:**
```
Authorization: Bearer <access_token>
```

**Body:**
```json
{
  "sessionId": "session-uuid",
  "chunkIndex": 0,
  "chunk": "base64-encoded-chunk-data"
}
```

#### `POST /api/v1/video/finalize`
Finalize video upload

#### `GET /api/v1/video/:videoId`
Get public video link

#### `DELETE /api/v1/video/:videoId`
Delete video (requires proctor/admin role)

## 🎯 Pluggable Video Storage

The VideoStorageService uses a plugin architecture:

```typescript
// server/services/videoStorage/index.ts
export interface IVideoStoragePlugin {
  uploadChunk(sessionId: string, chunk: Buffer, index: number): Promise<UploadChunkResult>;
  finalizeUpload(sessionId: string): Promise<FinalizeUploadResult>;
  getPublicLink(videoId: string): Promise<string>;
  deleteVideo(videoId: string): Promise<boolean>;
}
```

### Current Plugin: YouTube (Testing Only)

⚠️ **For testing purposes only. DO NOT use in production!**

- Videos are uploaded as **unlisted**
- Requires YouTube Data API v3 credentials
- Currently returns mocked responses
- Real implementation requires OAuth2 flow

### Future Plugin: S3 (Production Ready)

To swap to S3 storage:

1. Implement `server/services/videoStorage/s3.plugin.ts`
2. Update `server/services/videoStorage/index.ts`:
   ```typescript
   import { S3StoragePlugin } from "./s3.plugin";
   export const VideoStorageService = new S3StoragePlugin();
   ```

No other code changes required!

## 🛡️ Security Features

- **Helmet**: Security headers (CSP, HSTS, etc.)
- **CORS**: Configured for frontend origin
- **Rate Limiting**: 
  - General API: 100 requests/15 minutes
  - Auth endpoints: 5 requests/15 minutes
  - Video uploads: 10 requests/hour
- **JWT Authentication**: Access + refresh token flow
- **Input Validation**: express-validator on all endpoints
- **Error Handling**: Centralized error handler with proper status codes

## 🧪 Testing

### Manual Testing with cURL

```bash
# Health check
curl http://localhost:5000/api/v1/health

# Test video upload
curl -X POST http://localhost:5000/api/v1/video/test-upload \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "test-456"}'

# Register user (requires organization first)
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "orgId": "org-id-here",
    "role": "student"
  }'
```

## 🔧 Available Scripts

```bash
# Development (hot reload)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run migrations
tsx server/scripts/migrate.ts

# Type checking
npm run check

# Linting (when configured)
npm run lint

# Format code
npm run format
```

## 📊 Database Schema

### Organizations
- Multi-tenant organization management
- Webhook configuration for event notifications

### Users
- RBAC: `student`, `proctor`, `org_admin`, `super_admin`
- Organization scoping
- Password hashing with bcrypt

### Exams
- Exam definitions with scheduling
- Proctor configuration (JSON)
- Organization scoped

### Exam Sessions
- Student exam attempts
- Video recording links
- Proctor flags and metadata
- Status tracking

### Audit Logs
- Immutable event log
- Signed event chains for integrity
- Session-scoped telemetry

## 🚧 TODO: Next Steps

### Phase 1: Complete Authentication
- [ ] Implement refresh token rotation
- [ ] Add token blacklisting
- [ ] Email verification flow
- [ ] Password reset functionality
- [ ] Account lockout after failed attempts

### Phase 2: Organization & Exam Management
- [ ] Organization CRUD endpoints
- [ ] Exam creation and configuration
- [ ] Exam session lifecycle management
- [ ] Student enrollment

### Phase 3: Real Video Storage
- [ ] YouTube Data API v3 integration
- [ ] OAuth2 flow for YouTube
- [ ] S3 plugin implementation
- [ ] Chunked upload with resumability

### Phase 4: Proctoring Engine
- [ ] Telemetry event ingestion endpoint
- [ ] Signed event chain validation
- [ ] Real-time suspicious behavior detection
- [ ] Proctor dashboard alerts

### Phase 5: AI/ML Integration
- [ ] Face detection (TensorFlow.js or MediaPipe)
- [ ] Liveness detection
- [ ] Gaze tracking
- [ ] Behavior pattern analysis

## 📝 Development Guidelines

### Adding a New Endpoint

1. **Define schema** in `shared/schema.ts` (if new data model)
2. **Create repository** in `server/repositories/` (data access)
3. **Create service** in `server/services/` (business logic)
4. **Create controller** in `server/controllers/` (request handler)
5. **Add route** in `server/routes.ts` with validation
6. **Add tests** (TODO: test framework)

### Code Style

- Follow ESLint configuration
- Use Prettier for formatting
- TypeScript strict mode
- Descriptive variable names
- TODO comments for incomplete features

## 🔒 Security Reminders

1. **Never commit secrets** - Use Replit Secrets or environment variables
2. **YouTube is testing only** - Production must use private storage
3. **User consent required** - Always obtain consent before recording
4. **Data retention** - Implement proper retention and deletion policies
5. **Multi-tenant isolation** - Always scope queries by `orgId`
6. **JWT expiry** - Keep access tokens short-lived (15 minutes)

## 📄 License

MIT

## 👥 Support

For issues or questions, please contact the development team.

---

**Built with ❤️ for secure, reliable proctored exams**
