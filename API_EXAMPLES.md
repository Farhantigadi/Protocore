# ProctoCore API Examples

Quick reference guide for testing ProctoCore API endpoints.

## Base URL

```
http://localhost:5000/api/v1
```

## Health Check Endpoints

### Basic Health Check
```bash
curl http://localhost:5000/api/v1/health
```

**Expected Response:**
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

### Detailed Health Check (with DB status)
```bash
curl http://localhost:5000/api/v1/health/detailed
```

## Authentication Flow

### 1. Register New User
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "student1",
    "email": "student1@example.com",
    "password": "SecurePass123!",
    "orgId": "org-uuid-here",
    "role": "student"
  }'
```

**Expected Response:**
```json
{
  "ok": true,
  "data": {
    "user": {
      "id": "user-uuid",
      "username": "student1",
      "email": "student1@example.com",
      "orgId": "org-uuid",
      "role": "student",
      "isActive": true
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### 2. Login
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "student1",
    "password": "SecurePass123!"
  }'
```

### 3. Get Current User (Protected)
```bash
curl http://localhost:5000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

### 4. Refresh Token
```bash
curl -X POST http://localhost:5000/api/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN_HERE"
  }'
```

### 5. Logout
```bash
curl -X POST http://localhost:5000/api/v1/auth/logout \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

## Video Storage

### Test Upload (No Auth)
```bash
curl -X POST http://localhost:5000/api/v1/video/test-upload \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "test-session-123"
  }'
```

**Expected Response:**
```json
{
  "ok": true,
  "data": {
    "ok": true,
    "sessionId": "test-session-123",
    "publicUrl": "https://youtu.be/MOCK-test-session-123-...",
    "message": "Test upload successful (using mocked YouTube plugin)"
  }
}
```

### Upload Video Chunk (Requires Auth)
```bash
curl -X POST http://localhost:5000/api/v1/video/upload-chunk \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "session-uuid",
    "chunkIndex": 0,
    "chunk": "base64encodedchunkdata"
  }'
```

### Finalize Upload
```bash
curl -X POST http://localhost:5000/api/v1/video/finalize \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "session-uuid"
  }'
```

### Get Video Link
```bash
curl http://localhost:5000/api/v1/video/VIDEO_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

### Delete Video (Admin Only)
```bash
curl -X DELETE http://localhost:5000/api/v1/video/VIDEO_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

## Complete Workflow Example

### Step 1: Create Organization (Manual in DB for now)
You'll need to create an organization first. Use a database client or run migrations.

### Step 2: Register a Student
```bash
export ORG_ID="your-org-uuid"

curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d "{
    \"username\": \"alice_student\",
    \"email\": \"alice@university.edu\",
    \"password\": \"StrongPassword123!\",
    \"orgId\": \"$ORG_ID\",
    \"role\": \"student\"
  }"
```

### Step 3: Login and Save Token
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "alice_student",
    "password": "StrongPassword123!"
  }' | jq -r '.data.accessToken' > token.txt

export TOKEN=$(cat token.txt)
```

### Step 4: Test Video Upload
```bash
curl -X POST http://localhost:5000/api/v1/video/upload-chunk \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "exam-session-alice-001",
    "chunkIndex": 0,
    "chunk": "SGVsbG8gV29ybGQh"
  }'
```

### Step 5: Finalize Upload
```bash
curl -X POST http://localhost:5000/api/v1/video/finalize \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "exam-session-alice-001"
  }'
```

## Error Responses

### 400 Bad Request (Validation Error)
```json
{
  "ok": false,
  "error": {
    "message": "Validation failed",
    "code": "VALIDATION_ERROR",
    "details": [
      {
        "field": "username",
        "message": "Username must be at least 3 characters"
      }
    ]
  }
}
```

### 401 Unauthorized
```json
{
  "ok": false,
  "error": {
    "message": "Invalid or expired token",
    "code": "UNAUTHORIZED"
  }
}
```

### 403 Forbidden
```json
{
  "ok": false,
  "error": {
    "message": "You do not have permission to access this resource",
    "code": "FORBIDDEN"
  }
}
```

### 404 Not Found
```json
{
  "ok": false,
  "error": {
    "message": "Resource not found",
    "code": "NOT_FOUND"
  }
}
```

### 429 Too Many Requests
```json
{
  "ok": false,
  "error": {
    "message": "Too many requests from this IP, please try again later",
    "code": "RATE_LIMIT_EXCEEDED"
  }
}
```

## Postman Collection

Import this JSON into Postman for easier testing:

```json
{
  "info": {
    "name": "ProctoCore API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Health",
      "item": [
        {
          "name": "Health Check",
          "request": {
            "method": "GET",
            "url": "{{base_url}}/health"
          }
        },
        {
          "name": "Detailed Health",
          "request": {
            "method": "GET",
            "url": "{{base_url}}/health/detailed"
          }
        }
      ]
    },
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"username\": \"testuser\",\n  \"email\": \"test@example.com\",\n  \"password\": \"Password123!\",\n  \"orgId\": \"{{org_id}}\",\n  \"role\": \"student\"\n}"
            },
            "url": "{{base_url}}/auth/register"
          }
        },
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"username\": \"testuser\",\n  \"password\": \"Password123!\"\n}"
            },
            "url": "{{base_url}}/auth/login"
          }
        }
      ]
    },
    {
      "name": "Video",
      "item": [
        {
          "name": "Test Upload",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"sessionId\": \"test-123\"\n}"
            },
            "url": "{{base_url}}/video/test-upload"
          }
        }
      ]
    }
  ],
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:5000/api/v1"
    },
    {
      "key": "org_id",
      "value": "your-org-id-here"
    },
    {
      "key": "access_token",
      "value": ""
    }
  ]
}
```

## Testing with HTTPie

If you prefer HTTPie:

```bash
# Health check
http GET :5000/api/v1/health

# Register
http POST :5000/api/v1/auth/register \
  username=testuser \
  email=test@example.com \
  password=Pass123! \
  orgId=org-id \
  role=student

# Login
http POST :5000/api/v1/auth/login \
  username=testuser \
  password=Pass123!

# Test upload
http POST :5000/api/v1/video/test-upload \
  sessionId=test-456
```

## Notes

- All timestamps are in ISO 8601 format (UTC)
- All responses follow the standardized format: `{ ok: boolean, data?: any, error?: object }`
- Rate limits are per IP address
- JWT tokens expire after 15 minutes (access) and 7 days (refresh)
- Video chunks should be base64 encoded in production
