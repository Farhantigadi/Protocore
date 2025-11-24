import type { Express } from "express";
import { createServer, type Server } from "http";
import { Router } from "express";
import { HealthController } from "./controllers/health.controller";
import { AuthController } from "./controllers/auth.controller";
import { VideoController } from "./controllers/video.controller";
import { authenticateToken, requireRole } from "./middlewares/auth.middleware";
import { authLimiter, videoUploadLimiter } from "./middlewares/rateLimiter";
import { body } from "express-validator";
import { validate } from "./utils/validator";

export async function registerRoutes(app: Express): Promise<Server> {
  const apiV1 = Router();

  // ==========================================
  // Health Check Routes
  // ==========================================
  apiV1.get("/health", HealthController.checkHealth);
  apiV1.get("/health/detailed", HealthController.checkDetailedHealth);

  // ==========================================
  // Authentication Routes (Stubs)
  // ==========================================
  apiV1.post(
    "/auth/register",
    authLimiter,
    validate([
      body("username").notEmpty().isLength({ min: 3, max: 50 }),
      body("email").isEmail(),
      body("password").isLength({ min: 8 }),
      body("orgId").notEmpty(),
    ]),
    AuthController.register,
  );

  apiV1.post(
    "/auth/login",
    authLimiter,
    validate([
      body("username").notEmpty(),
      body("password").notEmpty(),
    ]),
    AuthController.login,
  );

  apiV1.post(
    "/auth/refresh",
    validate([
      body("refreshToken").notEmpty(),
    ]),
    AuthController.refresh,
  );

  apiV1.post(
    "/auth/logout",
    authenticateToken,
    AuthController.logout,
  );

  apiV1.get(
    "/auth/me",
    authenticateToken,
    AuthController.getCurrentUser,
  );

  // ==========================================
  // Video Storage Routes
  // ==========================================
  
  // Test endpoint (no auth required for testing)
  apiV1.post("/video/test-upload", VideoController.testUpload);

  // Production endpoints (require authentication)
  apiV1.post(
    "/video/upload-chunk",
    authenticateToken,
    videoUploadLimiter,
    VideoController.uploadChunk,
  );

  apiV1.post(
    "/video/finalize",
    authenticateToken,
    videoUploadLimiter,
    VideoController.finalizeUpload,
  );

  apiV1.get(
    "/video/:videoId",
    authenticateToken,
    VideoController.getVideoLink,
  );

  apiV1.delete(
    "/video/:videoId",
    authenticateToken,
    requireRole("proctor", "org_admin", "super_admin"),
    VideoController.deleteVideo,
  );

  // ==========================================
  // TODO: Additional Routes
  // ==========================================
  
  // Organizations
  // apiV1.get("/organizations", authenticateToken, OrganizationController.list);
  // apiV1.post("/organizations", authenticateToken, requireRole("super_admin"), OrganizationController.create);
  
  // Exams
  // apiV1.get("/exams", authenticateToken, ExamController.list);
  // apiV1.post("/exams", authenticateToken, requireRole("org_admin", "proctor"), ExamController.create);
  
  // Exam Sessions
  // apiV1.post("/sessions", authenticateToken, ExamSessionController.create);
  // apiV1.get("/sessions/:id", authenticateToken, ExamSessionController.get);
  
  // Proctoring Events
  // apiV1.post("/proctoring/events", authenticateToken, ProctorController.ingestEvent);
  // apiV1.get("/proctoring/sessions/:id/events", authenticateToken, ProctorController.getEvents);

  // ==========================================
  // Mount API v1 Router
  // ==========================================
  app.use("/api/v1", apiV1);

  const httpServer = createServer(app);

  return httpServer;
}
