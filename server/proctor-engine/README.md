# Proctor Engine Module

## Overview

The Proctor Engine is a modular, composable system for processing and analyzing proctoring telemetry data from exam sessions. It is designed to be extensible and support future AI-powered features like face detection, liveness checks, and gaze tracking.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Proctor Engine                        │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │   Event      │  │   Analysis   │  │   Detection  │ │
│  │  Ingestion   │─>│   Pipeline   │─>│   Modules    │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │   Scoring    │  │   Alerting   │  │   Audit      │ │
│  │   Engine     │<─│   System     │<─│   Logger     │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## Event Contract

All proctoring events must follow this standardized contract:

```typescript
interface ProctorEvent {
  sessionId: string;
  timestamp: number;
  eventType: ProctorEventType;
  data: EventData;
  signature?: string; // For event chain integrity
}

enum ProctorEventType {
  SESSION_START = "session_start",
  SESSION_END = "session_end",
  HEARTBEAT = "heartbeat",
  VISIBILITY_CHANGE = "visibility_change",
  FOCUS_LOST = "focus_lost",
  FACE_DETECTED = "face_detected",
  MULTIPLE_FACES = "multiple_faces",
  NO_FACE = "no_face",
  GAZE_DEVIATION = "gaze_deviation",
  AUDIO_DETECTED = "audio_detected",
  SUSPICIOUS_BEHAVIOR = "suspicious_behavior",
}
```

## Detection Modules (Future Implementation)

### 1. Face Detection Module
- Verify single face present in video frame
- Detect multiple faces (potential cheating)
- Alert when no face detected

### 2. Liveness Detection
- Detect real person vs. photo/video
- Blink detection
- Random challenge-response

### 3. Gaze Tracking
- Monitor eye movement patterns
- Detect looking away from screen
- Identify suspicious patterns

### 4. Audio Analysis
- Detect background voices
- Identify suspicious sounds
- Ambient noise monitoring

### 5. Behavior Analysis
- Monitor mouse/keyboard patterns
- Detect copy-paste attempts
- Track application switching

## Event Processing Pipeline

```
Frontend (MediaRecorder) 
    ↓
WebSocket/HTTP Stream
    ↓
Event Ingestion Service
    ↓
Validation & Enrichment
    ↓
Event Queue (for async processing)
    ↓
Analysis Pipeline
    ├─> Face Detection Module
    ├─> Gaze Tracking Module
    ├─> Behavior Analysis Module
    └─> Audio Analysis Module
    ↓
Scoring Engine (aggregate suspicion score)
    ↓
Alerting System (notify proctors)
    ↓
Audit Logger (immutable event log)
    ↓
Database Storage
```

## Signed Event Chains

To ensure integrity and prevent tampering:

1. Each event includes a signature based on:
   - Previous event signature (creating a chain)
   - Event data
   - Timestamp
   - Session secret

2. Server validates:
   - Event sequence integrity
   - No missing events
   - No timestamp manipulation

## Integration Points

### Frontend Integration
```typescript
// MediaRecorder captures video
// JavaScript SDK sends telemetry events

import { ProctorSDK } from '@proctocore/sdk';

const proctor = new ProctorSDK({
  sessionId: 'exam-session-123',
  apiEndpoint: '/api/v1/proctoring/events'
});

proctor.startMonitoring();
proctor.on('suspicious', (event) => {
  console.warn('Suspicious behavior detected', event);
});
```

### Backend Integration
```typescript
// Process incoming events

import { ProctorEngine } from './proctor-engine';

const engine = new ProctorEngine();

app.post('/api/v1/proctoring/events', async (req, res) => {
  const event = req.body;
  const result = await engine.processEvent(event);
  
  if (result.flagged) {
    await notifyProctor(result);
  }
  
  res.json({ ok: true });
});
```

## AI/ML Integration (Future)

The Proctor Engine is designed to integrate with AI/ML models:

1. **TensorFlow.js** for browser-based face detection
2. **MediaPipe** for pose and gaze estimation
3. **Custom ML models** for behavior pattern recognition
4. **Cloud AI APIs** for advanced analysis

## Current Status

**Status**: Module skeleton created
**Next Steps**:
1. Implement event ingestion endpoint
2. Create event validation logic
3. Build signed event chain verification
4. Add basic suspicious behavior detection
5. Integrate with exam session lifecycle

## TODO Implementation

See `index.ts` for the initial implementation skeleton and TODOs.
