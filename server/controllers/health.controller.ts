import { Request, Response } from "express";
import { ResponseFormatter } from "../utils/responseFormatter";
import { config } from "../config";
import { getDatabase } from "../db/connection";

/**
 * Health check controller
 * Returns system status and environment information
 */
export class HealthController {
  /**
   * GET /api/v1/health
   * Basic health check endpoint
   */
  static async checkHealth(req: Request, res: Response): Promise<Response> {
    return ResponseFormatter.success(res, {
      ok: true,
      env: config.nodeEnv,
      timestamp: new Date().toISOString(),
      service: "ProctoCore API",
      version: "1.0.0",
    });
  }

  /**
   * GET /api/v1/health/detailed
   * Detailed health check including database connectivity
   */
  static async checkDetailedHealth(req: Request, res: Response): Promise<Response> {
    let dbStatus = "unknown";
    let dbError = null;

    try {
      const db = await getDatabase();
      await db.raw("SELECT 1");
      dbStatus = "connected";
    } catch (error) {
      dbStatus = "disconnected";
      dbError = error instanceof Error ? error.message : "Unknown error";
    }

    return ResponseFormatter.success(res, {
      ok: dbStatus === "connected",
      env: config.nodeEnv,
      timestamp: new Date().toISOString(),
      service: "ProctoCore API",
      version: "1.0.0",
      database: {
        status: dbStatus,
        error: dbError,
      },
    });
  }
}
